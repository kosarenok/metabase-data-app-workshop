import { useAction, useMetabaseQuery } from "@metabase/embedding-sdk-react/data-app";
import { useMemo, useState } from "react";

import { BARRI_SHAPES, MAP_HEIGHT, MAP_WIDTH } from "./barriShapes";
import { type Barri, explain, totals } from "./explain";
import { castVote } from "./metabase.actions";
import { barriStats, districtList, votesByBarri } from "./metabase.queries";

// Sequential blues for tourist flats per 1,000 residents (one hue, light → dark).
const BINS = [0.5, 2, 5, 10, 25];
const COLORS = ["#EAF2FF", "#C3D9FF", "#8DB7FF", "#4D96FF", "#1F6FE0", "#0B3F8C"];
const colorFor = (v: number) => COLORS[BINS.filter((b) => v >= b).length];

export function errorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const { data } = error;
    if (typeof data === "string") return data;
    if (typeof data === "object" && data !== null && "message" in data && typeof data.message === "string") {
      return data.message;
    }
  }
  return error instanceof Error ? error.message : String(error);
}

const num = (v: unknown): number | null => (v == null || v === "" ? null : Number(v));
const fmt = (v: number | null, d = 0) => (v == null ? "–" : v.toLocaleString("en", { maximumFractionDigits: d }));

export default function App() {
  const stats = useMetabaseQuery(barriStats);
  const dists = useMetabaseQuery(districtList);
  const votes = useMetabaseQuery(votesByBarri);
  const vote = useAction(castVote);

  const [district, setDistrict] = useState<number | "all">("all");
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [voted, setVoted] = useState<string | null>(null);

  const barris: Barri[] = useMemo(
    () =>
      (stats.data?.rows ?? []).map((r) => ({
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
      })),
    [stats.data],
  );
  const byId = useMemo(() => new Map(barris.map((b) => [b.id, b])), [barris]);
  const districtNames = useMemo(
    () => new Map((dists.data?.rows ?? []).map((r) => [Number(r.id), String(r.name)])),
    [dists.data],
  );
  const voteCounts = useMemo(
    () => new Map((votes.data?.rows ?? []).map((r) => [Number(r.barri_id), Number(r.votes)])),
    [votes.data],
  );

  const inScope = district === "all" ? barris : barris.filter((b) => b.districtId === district);
  const city = useMemo(() => totals(barris), [barris]);
  const scope = useMemo(() => totals(inScope), [inScope]);

  const activeId = hovered ?? pinned;
  const active = activeId != null ? byId.get(activeId) : undefined;
  const story = active ? explain(active, barris, city) : null;

  const ranking = [...voteCounts.entries()]
    .filter(([id]) => district === "all" || byId.get(id)?.districtId === district)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const totalVotes = [...voteCounts.values()].reduce((a, v) => a + v, 0);

  async function onVote(b: Barri) {
    try {
      await vote.execute({ barri_id: b.id });
      setVoted(b.name);
      await votes.refetch();
    } catch {
      // shown from vote.error
    }
  }

  const error = stats.error ?? dists.error;
  if (error) return <Page><p style={{ color: "#E5484D" }}>{errorMessage(error)}</p></Page>;
  if (!stats.data) return <Page><p>Loading Barcelona…</p></Page>;

  return (
    <Page>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0 }}>Barri Scout</h1>
          <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
            Where in Barcelona would you live? Hover a barri to see its numbers, click to pin it, then vote.
          </p>
        </div>
        <label style={{ fontSize: 14 }}>
          District{" "}
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value === "all" ? "all" : Number(e.target.value))}
          >
            <option value="all">All of Barcelona</option>
            {[...districtNames.entries()].sort((a, b) => a[0] - b[0]).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>
      </header>

      <section style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "16px 0" }}>
        <Kpi label="Residents (2026)" value={fmt(scope.population)} />
        <Kpi label="Tourist flats per 1,000 residents" value={fmt(scope.touristFlatsPer1000, 1)} />
        <Kpi label="Airbnb listings per 1,000 residents" value={fmt(scope.airbnbPer1000, 1)} />
        <Kpi label="Income per person, typical barri (2023)" value={`€${fmt(scope.medianIncome)}`} />
        <Kpi label="Votes cast" value={fmt(totalVotes)} />
      </section>

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 460px", maxWidth: 640 }}>
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            role="img"
            aria-label="Map of Barcelona's barris coloured by tourist flats per 1,000 residents"
            style={{ width: "100%", height: "auto", display: "block" }}
            onMouseLeave={() => setHovered(null)}
          >
            {BARRI_SHAPES.map((s) => {
              const b = byId.get(s.id);
              const dim = district !== "all" && s.district !== district;
              const isActive = s.id === activeId;
              return (
                <path
                  key={s.id}
                  d={s.d}
                  fill={b ? colorFor(b.touristFlatsPer1000) : "#eee"}
                  fillOpacity={dim ? 0.25 : 1}
                  stroke={isActive ? "#111827" : "white"}
                  strokeWidth={isActive ? 3 : 1}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHovered(s.id)}
                  onClick={() => setPinned(s.id)}
                >
                  <title>{s.name}</title>
                </path>
              );
            })}
          </svg>
          <Legend />
          <p style={{ fontSize: 12, color: "#6b7280" }}>
            Boundaries: Open Data BCN (CC BY 4.0). Tourist flats: city register (HUT). Airbnb: Inside Airbnb, 17 Sep 2026.
          </p>
        </div>

        <aside style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={card}>
            {active && story ? (
              <>
                <h2 style={{ margin: 0 }}>{active.name}</h2>
                <p style={{ margin: "2px 0 12px", color: "#6b7280" }}>{districtNames.get(active.districtId)}</p>
                <dl style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 12px", margin: 0 }}>
                  <Stat k="Residents (2026)" v={fmt(active.population)} />
                  <Stat k="Income per person (2023)" v={`€${fmt(active.income)}`} />
                  <Stat k="Home value, €/m² (2026)" v={`€${fmt(active.cadastral)}`} />
                  <Stat k="Tourist flats per 1,000" v={fmt(active.touristFlatsPer1000, 1)} />
                  <Stat k="Airbnb listings per 1,000" v={fmt(active.airbnbPer1000, 1)} />
                  <Stat k="Airbnb, whole flat, €/night" v={active.airbnbMedianPrice == null ? "–" : `€${fmt(active.airbnbMedianPrice)}`} />
                  <Stat k="Votes" v={fmt(voteCounts.get(active.id) ?? 0)} />
                </dl>
                <h3 style={{ margin: "14px 0 4px", fontSize: 15 }}>What the data says</h3>
                <ul style={{ margin: 0, paddingLeft: 18, color: "#374151" }}>
                  {story.data.map((t) => <li key={t}>{t}</li>)}
                </ul>
                <h3 style={{ margin: "14px 0 4px", fontSize: 15 }}>What it means for your vote</h3>
                <p style={{ margin: 0 }}>{story.forVoters}</p>
                <button
                  type="button"
                  onClick={() => onVote(active)}
                  disabled={vote.isExecuting}
                  style={{ marginTop: 14, padding: "8px 14px", borderRadius: 8, border: 0, background: "#4D96FF", color: "white", fontWeight: 600, cursor: "pointer" }}
                >
                  {vote.isExecuting ? "Voting…" : `I'd live in ${active.name}`}
                </button>
              </>
            ) : (
              <p style={{ margin: 0, color: "#6b7280" }}>Hover a barri on the map to see its numbers and what they mean.</p>
            )}
            {voted && !vote.error ? <p style={{ color: "#2BA672", margin: "8px 0 0" }}>Thanks! Your vote for {voted} is in.</p> : null}
            {vote.error ? <p style={{ color: "#E5484D", margin: "8px 0 0" }}>{errorMessage(vote.error)}</p> : null}
          </div>

          <div style={card}>
            <h3 style={{ margin: "0 0 8px" }}>Most popular {district === "all" ? "barris" : `in ${districtNames.get(district)}`}</h3>
            {votes.error ? (
              <p style={{ color: "#E5484D" }}>{errorMessage(votes.error)}</p>
            ) : ranking.length === 0 ? (
              <p style={{ margin: 0, color: "#6b7280" }}>No votes yet. Be the first.</p>
            ) : (
              <ol style={{ margin: 0, paddingLeft: 20 }}>
                {ranking.map(([id, n]) => (
                  <li key={id}>
                    <button type="button" onClick={() => setPinned(id)} style={{ background: "none", border: 0, padding: 0, cursor: "pointer", color: "#1f2937" }}>
                      {byId.get(id)?.name ?? `Barri ${id}`}
                    </button>{" "}
                    <span style={{ color: "#6b7280" }}>· {n} vote{n === 1 ? "" : "s"}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </Page>
  );
}

const card = { border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, background: "white" } as const;

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", boxSizing: "border-box", padding: 24, background: "#F8FAFC", color: "#1f2937" }}>
      {children}
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ ...card, minWidth: 150, flex: "1 1 150px" }}>
      <div style={{ fontSize: 12, color: "#6b7280" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt style={{ color: "#6b7280" }}>{k}</dt>
      <dd style={{ margin: 0, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{v}</dd>
    </>
  );
}

function Legend() {
  const labels = ["< 0.5", "0.5–2", "2–5", "5–10", "10–25", "25+"];
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, marginTop: 8, flexWrap: "wrap" }}>
      <span style={{ color: "#4b5563" }}>Tourist flats per 1,000 residents:</span>
      {COLORS.map((c, i) => (
        <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 14, height: 14, background: c, border: "1px solid #cbd5e1", display: "inline-block" }} />
          {labels[i]}
        </span>
      ))}
    </div>
  );
}
