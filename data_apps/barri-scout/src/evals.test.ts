// Evals: the app's numbers and generated explanations, checked against independent SQL.
// Fixtures come from `evals/refresh_fixtures.sh` (repo root): the input rows the app
// reads, and expected values computed from the RAW tables, not the summary columns.
// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { BARRI_PHOTOS } from "./barriPhotos";
import { BARRI_SHAPES } from "./barriShapes";
import { explain, flatsRate, toBarri, totals } from "./explain";

const fx = (f: string) => JSON.parse(readFileSync(resolve(__dirname, "../../../evals/fixtures", f), "utf8"));
const barris = (fx("barris.json") as Record<string, unknown>[]).map(toBarri);
const [city] = fx("expected_city.json") as {
  residents: number; flats_per_1000: number; airbnb_per_1000: number; median_income: number; median_cadastral: number;
}[];
const districts = fx("expected_districts.json") as { district_id: number; residents: number; flats_per_1000: number }[];
const perBarri = new Map(
  (fx("expected_barris.json") as { id: number; flats_per_1000: number; flats_rank: number }[]).map((r) => [r.id, r]),
);
const app = totals(barris);

describe("metrics match independent SQL", () => {
  it("covers all 73 barris", () => expect(barris).toHaveLength(73));

  it("city KPIs", () => {
    expect(app.population).toBe(city.residents);
    expect(app.touristFlatsPer1000).toBeCloseTo(city.flats_per_1000, 6);
    expect(app.airbnbPer1000).toBeCloseTo(city.airbnb_per_1000, 6);
    expect(app.medianIncome).toBe(city.median_income);
    expect(app.medianCadastral).toBe(city.median_cadastral);
  });

  it.each(districts)("district $district_id KPIs", (d) => {
    const t = totals(barris.filter((b) => b.districtId === d.district_id));
    expect(t.population).toBe(d.residents);
    expect(t.touristFlatsPer1000).toBeCloseTo(d.flats_per_1000, 6);
  });

  it("per-barri rate (shown to 1 decimal) matches the raw-table rate", () => {
    for (const b of barris) {
      expect(Math.abs(b.touristFlatsPer1000 - perBarri.get(b.id)!.flats_per_1000), b.name).toBeLessThanOrEqual(0.05);
    }
  });
});

describe("Library metrics (what the KPI strip shows) match independent SQL", () => {
  type MetricRow = {
    "District ID"?: number;
    Residents: number;
    "Tourist flats per 1,000 residents": number;
    "Airbnb listings per 1,000 residents": number;
  };
  const [mCity] = fx("metric_kpis_city.json") as MetricRow[];
  const mDistricts = fx("metric_kpis_districts.json") as MetricRow[];

  it("city: residents, tourist flats and Airbnb per 1,000", () => {
    expect(mCity.Residents).toBe(city.residents);
    expect(mCity["Tourist flats per 1,000 residents"]).toBeCloseTo(city.flats_per_1000, 9);
    expect(mCity["Airbnb listings per 1,000 residents"]).toBeCloseTo(city.airbnb_per_1000, 9);
  });

  it("every district: residents and tourist flats per 1,000", () => {
    expect(mDistricts).toHaveLength(districts.length);
    for (const d of districts) {
      const m = mDistricts.find((r) => r["District ID"] === d.district_id);
      expect(m, `district ${d.district_id}`).toBeDefined();
      expect(m!.Residents).toBe(d.residents);
      expect(m!["Tourist flats per 1,000 residents"]).toBeCloseTo(d.flats_per_1000, 9);
    }
  });

  it("metrics equal the app's own population-weighted totals (no drift between the two definitions)", () => {
    const t = totals(barris);
    expect(t.population).toBe(mCity.Residents);
    expect(t.touristFlatsPer1000).toBeCloseTo(mCity["Tourist flats per 1,000 residents"], 9);
    expect(t.airbnbPer1000).toBeCloseTo(mCity["Airbnb listings per 1,000 residents"], 9);
  });
});

describe("explanations are faithful to the data", () => {
  const cases = barris.map((b) => ({ b, e: explain(b, barris, app) }));

  it("never print broken values", () => {
    for (const { b, e } of cases) {
      const text = [...e.data, e.forVoters].join(" ");
      expect(text, b.name).not.toMatch(/NaN|undefined|null|Infinity/);
      expect(e.forVoters.length, b.name).toBeGreaterThan(20);
    }
  });

  it("quote the barri's own rate and the right rank", () => {
    for (const { b, e } of cases) {
      expect(e.data[0], b.name).toContain(perBarri.get(b.id)!.flats_per_1000.toFixed(1));
      const rank = Number(e.data[0].match(/#(\d+) of 73/)?.[1]);
      expect(rank, b.name).toBe(perBarri.get(b.id)!.flats_rank);
    }
  });

  it("label tourism consistently with the ratio to the city rate", () => {
    for (const { b, e } of cases) {
      const ratio = flatsRate(b) / city.flats_per_1000;
      const expected = ratio >= 2 ? "very high" : ratio >= 1.2 ? "high" : ratio <= 0.5 ? "low" : "average";
      expect(e.data[0], b.name).toContain(`Tourist pressure is ${expected}`);
    }
  });

  it("give advice that matches the tourism label", () => {
    for (const { b, e } of cases) {
      const high = /is (very high|high)/.test(e.data[0]);
      expect(/visitors/.test(e.forVoters), b.name).toBe(high);
    }
  });

  it("mention the Airbnb price only when it exists (entire homes only)", () => {
    for (const { b, e } of cases) {
      expect(e.data.some((t) => t.includes("a night")), b.name).toBe(b.airbnbMedianPrice != null);
    }
  });
});

describe("map", () => {
  it("has exactly one shape per barri, with matching names", () => {
    expect(BARRI_SHAPES.map((s) => s.id).sort((a, b) => a - b)).toEqual(barris.map((b) => b.id).sort((a, b) => a - b));
    for (const s of BARRI_SHAPES) expect(s.name).toBe(barris.find((b) => b.id === s.id)!.name);
    for (const s of BARRI_SHAPES) expect(s.d.length, s.name).toBeGreaterThan(20);
  });
});

describe("photos", () => {
  const manifest = readFileSync(resolve(__dirname, "../data_app.yaml"), "utf8");
  const photos = barris.map((b) => ({ b, p: BARRI_PHOTOS[b.id] }));

  it("every barri has a photo, and no photo repeats", () => {
    for (const { b, p } of photos) expect(p, b.name).toBeDefined();
    expect(new Set(photos.map(({ p }) => p.url)).size).toBe(barris.length);
  });

  it("no photo is a map, flag or emblem (bitmap photos only, no locator maps)", () => {
    for (const { b, p } of photos) {
      expect(p.url, b.name).toMatch(/\.(jpe?g)$/i);
      expect(decodeURIComponent(p.url), b.name).not.toMatch(/mapa|map_|locat|escut|bandera|flag|coat_of_arms|plànol/i);
    }
  });

  it("every photo is credited and licensed", () => {
    for (const { b, p } of photos) {
      expect(p.credit.length, b.name).toBeGreaterThan(3);
      expect(p.license, b.name).toMatch(/CC|Public domain/);
    }
  });

  it("every photo host is in allowed_hosts", () => {
    for (const { b, p } of photos) expect(manifest, b.name).toContain(new URL(p.url).origin);
  });
});
