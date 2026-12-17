// Turns a barri's numbers into a plain-language explanation.
// The rules were written by Claude when the app was built; the app makes no LLM call
// at runtime (no API keys in the bundle).

export type Barri = {
  id: number;
  name: string;
  districtId: number;
  population: number;
  income: number | null; // € per person, 2023
  cadastral: number | null; // € per m², 2026
  touristFlats: number;
  touristFlatsPer1000: number;
  airbnbListings: number;
  airbnbPer1000: number;
  airbnbMedianPrice: number | null; // entire homes only
};

const num = (v: unknown): number | null => (v == null || v === "" ? null : Number(v));

// Maps one row of the barriStats question (Postgres column names) to a Barri.
export function toBarri(r: Record<string, unknown>): Barri {
  return {
    id: Number(r.id),
    name: String(r.name),
    districtId: Number(r.district_id),
    population: num(r.population) ?? 0,
    income: num(r.income_per_person_eur),
    cadastral: num(r.cadastral_value_eur_m2),
    touristFlats: num(r.tourist_flats) ?? 0,
    touristFlatsPer1000: num(r.tourist_flats_per_1000) ?? 0,
    airbnbListings: num(r.airbnb_listings) ?? 0,
    airbnbPer1000: num(r.airbnb_listings_per_1000) ?? 0,
    airbnbMedianPrice: num(r.airbnb_median_price_eur),
  };
}

export type Totals = {
  barris: number;
  population: number;
  touristFlats: number;
  airbnbListings: number;
  touristFlatsPer1000: number; // Σ flats / Σ residents × 1000
  airbnbPer1000: number; // Σ listings / Σ residents × 1000
  medianIncome: number | null; // median of barri values
  medianCadastral: number | null; // median of barri values
};

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function totals(rows: Barri[]): Totals {
  const population = rows.reduce((a, r) => a + r.population, 0);
  const touristFlats = rows.reduce((a, r) => a + r.touristFlats, 0);
  const airbnbListings = rows.reduce((a, r) => a + r.airbnbListings, 0);
  return {
    barris: rows.length,
    population,
    touristFlats,
    airbnbListings,
    touristFlatsPer1000: population ? (touristFlats / population) * 1000 : 0,
    airbnbPer1000: population ? (airbnbListings / population) * 1000 : 0,
    medianIncome: median(rows.flatMap((r) => (r.income == null ? [] : [r.income]))),
    medianCadastral: median(rows.flatMap((r) => (r.cadastral == null ? [] : [r.cadastral]))),
  };
}

function rank(rows: Barri[], b: Barri, key: (r: Barri) => number | null): number {
  const v = key(b);
  if (v == null) return 0;
  return rows.filter((r) => (key(r) ?? -Infinity) > v).length + 1;
}

const pct = (a: number, b: number) => Math.round(((a - b) / b) * 100);

// Exact rate from counts; the stored per-1,000 column is rounded to 1 decimal, which creates false ties.
export const flatsRate = (b: Barri) => (b.population ? (b.touristFlats / b.population) * 1000 : 0);

export type Explanation = { data: string[]; forVoters: string };

export function explain(b: Barri, all: Barri[], city: Totals): Explanation {
  const data: string[] = [];
  const n = all.length;

  const rate = flatsRate(b);
  const tRatio = city.touristFlatsPer1000 ? rate / city.touristFlatsPer1000 : 1;
  const tRank = rank(all, b, flatsRate);
  const tourism =
    tRatio >= 2 ? "very high" : tRatio >= 1.2 ? "high" : tRatio <= 0.5 ? "low" : "average";
  data.push(
    `Tourist pressure is ${tourism}: ${rate.toFixed(1)} registered tourist flats per 1,000 residents, ` +
      `${tRatio.toFixed(1)}× the city rate (#${tRank} of ${n}).`,
  );

  let richer = false;
  if (b.income != null && city.medianIncome) {
    const d = pct(b.income, city.medianIncome);
    richer = d > 15;
    data.push(
      `Income is €${Math.round(b.income).toLocaleString("en")} per person (2023), ` +
        (Math.abs(d) <= 15 ? "close to the typical barri." : `${Math.abs(d)}% ${d > 0 ? "above" : "below"} the typical barri.`),
    );
  }

  let pricey = false;
  if (b.cadastral != null && city.medianCadastral) {
    const d = pct(b.cadastral, city.medianCadastral);
    pricey = d > 15;
    data.push(
      `Homes are valued at €${Math.round(b.cadastral).toLocaleString("en")}/m² (cadastral, 2026), ` +
        (Math.abs(d) <= 15 ? "about the city's typical level." : `${Math.abs(d)}% ${d > 0 ? "above" : "below"} the typical barri.`),
    );
  }

  if (b.airbnbMedianPrice != null) {
    data.push(
      `${b.airbnbListings.toLocaleString("en")} Airbnb listings; a whole flat costs about €${b.airbnbMedianPrice} a night (median).`,
    );
  }

  let forVoters: string;
  if (tourism === "very high" || tourism === "high") {
    forVoters =
      "Central and lively, but you'd share the street with visitors: more noise, and short-term rentals compete with residents for flats." +
      (pricey ? " Expect to pay a premium." : "");
  } else if (tourism === "low" && !pricey) {
    forVoters = "A residents' neighbourhood: quieter, fewer tourist flats, and homes cost less than the city's typical barri.";
  } else if (tourism === "low") {
    forVoters = "Quiet and residential, with few tourists, but homes here are expensive.";
  } else if (richer && pricey) {
    forVoters = "Comfortable and well-off, with moderate tourism. Good to live in, if your budget allows.";
  } else {
    forVoters = "A balanced choice: tourism and prices are both near the city's typical levels.";
  }
  return { data, forVoters };
}
