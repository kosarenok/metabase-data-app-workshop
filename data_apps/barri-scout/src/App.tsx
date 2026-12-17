import { useAction, useMetabaseQuery } from "@metabase/embedding-sdk-react/data-app";
import { useMemo, useState } from "react";

import { BARRI_SHAPES, MAP_HEIGHT, MAP_WIDTH, TILE_ZOOM, TILES } from "./barriShapes";
import { type Barri, explain, flatsRate, toBarri, totals } from "./explain";
import { castVote } from "./metabase.actions";
import { BARRI_PHOTOS } from "./barriPhotos";
import { useTiles } from "./useTiles";
import { barriStats, districtList, votesByBarri } from "./metabase.queries";

// Sequential blues for tourist flats per 1,000 residents (one hue, light → dark).
const BINS = [0.5, 2, 5, 10, 25];
const COLORS = ["#EAF2FF", "#C3D9FF", "#8DB7FF", "#4D96FF", "#1F6FE0", "#0B3F8C"];
const colorFor = (v: number) => COLORS[BINS.filter((b) => v >= b).length];

// Orthophoto tiles from the Institut Cartogràfic i Geològic de Catalunya (ICGC), CC BY 4.0.
// The host is listed in data_app.yaml's allowed_hosts.
const tileUrl = (x: number, y: number) =>
  `https://geoserveis.icgc.cat/icc_mapesmultibase/noutm/wmts/orto/GRID3857/${TILE_ZOOM}/${x}/${y}.jpeg`;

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
  const [layer, setLayer] = useState<"satellite" | "colour">("satellite");
  const tileImages = useTiles(
    TILES.map((t) => tileUrl(t.x, t.y)),
    layer === "satellite",
  );
  const [cursor, setCursor] = useState<{ x: number; y: number; w: number } | null>(null);

  const barris: Barri[] = useMemo(
    () =>
      (stats.data?.rows ?? []).map((r) => toBarri(r)),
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
  const photo = active ? BARRI_PHOTOS[active.id] : undefined;
  const photoImages = useTiles(photo ? [photo.url] : [], photo != null);
  const photoSrc = photo ? photoImages[photo.url] : undefined;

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
        <div style={{ flex: "1 1 360px", minWidth: 0, maxWidth: 680, position: "relative" }}>
          <div role="group" aria-label="Map layer" style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            {(["satellite", "colour"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={layer === l}
                onClick={() => setLayer(l)}
                style={{
                  padding: "4px 12px",
                  borderRadius: 999,
                  border: "1px solid #cbd5e1",
                  background: layer === l ? "#1f2937" : "white",
                  color: layer === l ? "white" : "#1f2937",
                  cursor: "pointer",
                }}
              >
                {l === "satellite" ? "Satellite" : "Colour only"}
              </button>
            ))}
          </div>
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            role="img"
            aria-label="Map of Barcelona's barris coloured by tourist flats per 1,000 residents"
            style={{ width: "100%", height: "auto", display: "block", borderRadius: 12, background: layer === "satellite" ? "#1f2937" : "transparent" }}
            onMouseLeave={() => {
              setHovered(null);
              setCursor(null);
            }}
            onMouseMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              setCursor({ x: e.clientX - box.left, y: e.clientY - box.top, w: box.width });
            }}
          >
            {layer === "satellite"
              ? TILES.map((t) => {
                  const src = tileImages[tileUrl(t.x, t.y)];
                  return src ? (
                    <image key={`${t.x}-${t.y}`} href={src} x={t.left} y={t.top} width={256} height={256} />
                  ) : null;
                })
              : null}
            {BARRI_SHAPES.map((s) => {
              const b = byId.get(s.id);
              const dim = district !== "all" && s.district !== district;
              const isActive = s.id === activeId;
              return (
                <path
                  key={s.id}
                  d={s.d}
                  fill={b ? colorFor(b.touristFlatsPer1000) : "#eee"}
                  fillOpacity={
                    layer === "satellite" ? (isActive ? 0.05 : dim ? 0 : 0.4) : dim ? 0.25 : 1
                  }
                  stroke={isActive ? (layer === "satellite" ? "#FACC15" : "#111827") : "white"}
                  strokeOpacity={layer === "satellite" && !isActive ? 0.8 : 1}
                  strokeWidth={isActive ? 3.5 : 1.2}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHovered(s.id)}
                  onClick={() => setPinned(s.id)}
                />
              );
            })}
          </svg>
          {hovered != null && cursor && byId.get(hovered) ? (
            <MapTooltip
              b={byId.get(hovered)!}
              district={districtNames.get(byId.get(hovered)!.districtId)}
              votes={voteCounts.get(hovered) ?? 0}
              cityRate={city.touristFlatsPer1000}
              x={cursor.x}
              y={cursor.y}
              flip={cursor.x + 250 > cursor.w && cursor.x > 250}
            />
          ) : null}
          <Legend />
          <p style={{ fontSize: 12, color: "#6b7280" }}>
            Imagery: ICGC orthophoto (CC BY 4.0). Boundaries: Open Data BCN (CC BY 4.0). Tourist flats: city register (HUT). Airbnb: Inside Airbnb, 17 Sep 2026.
          </p>
        </div>

        <aside style={{ flex: "1 1 300px", minWidth: 280, display: "flex", flexDirection: "column", gap: 16, position: "sticky", top: 16 }}>
          <div style={card}>
            {active && story ? (
              <>
                {photo ? (
                  <figure style={{ margin: "-16px -16px 12px" }}>
                    <div
                      style={{
                        aspectRatio: "16 / 9",
                        borderRadius: "12px 12px 0 0",
                        background: "#e5e7eb",
                        backgroundImage: photoSrc ? `url("${photoSrc}")` : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                      role="img"
                      aria-label={`Photo of ${active.name}`}
                    />
                    <figcaption style={{ fontSize: 11, color: "#6b7280", padding: "4px 16px 0" }}>
                      {photo.credit} · {photo.license}
                    </figcaption>
                  </figure>
                ) : null}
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

function MapTooltip(props: {
  b: Barri; district?: string; votes: number; cityRate: number; x: number; y: number; flip: boolean;
}) {
  const { b, district, votes, cityRate, x, y, flip } = props;
  const rate = flatsRate(b);
  return (
    <div
      style={{
        position: "absolute",
        left: flip ? undefined : x + 14,
        right: flip ? `calc(100% - ${x - 14}px)` : undefined,
        top: y + 14,
        pointerEvents: "none",
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        boxShadow: "0 6px 20px rgba(15, 23, 42, 0.15)",
        padding: "10px 12px",
        fontSize: 13,
        minWidth: 220,
        zIndex: 2,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 14 }}>{b.name}</div>
      <div style={{ color: "#6b7280", marginBottom: 6 }}>{district}</div>
      <div>Tourist flats / 1,000: <b>{rate.toFixed(1)}</b> ({(rate / cityRate).toFixed(1)}× city)</div>
      <div>Income / person (2023): <b>€{fmt(b.income)}</b></div>
      <div>Home value (2026): <b>€{fmt(b.cadastral)}/m²</b></div>
      <div>Residents: <b>{fmt(b.population)}</b> · Votes: <b>{votes}</b></div>
      <div style={{ color: "#4D96FF", marginTop: 6 }}>Click to pin, read the story and vote</div>
    </div>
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
