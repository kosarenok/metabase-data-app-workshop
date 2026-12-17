// Design tokens and the app's stylesheet. The SDK theme (src/theme.ts) reuses these colours.
// The page is styled with plain CSS classes (prefix `bs-`), rendered once by <GlobalStyles />.

export const color = {
  paper: "#EDF1F4", // page background: a cool, salt-washed grey
  surface: "#FFFFFF",
  ink: "#0E2233", // deep Mediterranean navy: text and masthead
  inkSoft: "#1C3449",
  slate: "#4A5B6B", // secondary text (7.0:1 on white, 6.2:1 on paper)
  mist: "#5F6E7C", // tertiary text (5.0:1 on white)
  rule: "#D5DDE3",
  sea: "#1059B3", // accent: buttons, links, focus (6.4:1 with white)
  seaTint: "#E7F0FA",
  seaTintLight: "#F3F7FC",
  sun: "#F2B705", // the selected barri on the map
  positive: "#1E7A50",
  negative: "#B4252C",
} as const;

export const font = {
  sans: '"Avenir Next", "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, sans-serif',
  serif: 'Charter, "Iowan Old Style", "Sitka Text", Cambria, Georgia, serif',
} as const;

// Tourist flats per 1,000 residents: sequential blues, one hue, light → dark.
export const choropleth = {
  bins: [0.5, 2, 5, 10, 25],
  colors: ["#EAF2FF", "#C3D9FF", "#8DB7FF", "#4D96FF", "#1F6FE0", "#0B3F8C"],
  labels: ["< 0.5", "0.5–2", "2–5", "5–10", "10–25", "25+"],
} as const;

export const colorFor = (v: number) => choropleth.colors[choropleth.bins.filter((b) => v >= b).length];

const c = color;

export const css = /* css */ `
.bs-root {
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: ${c.paper};
  color: ${c.ink};
  font-family: ${font.sans};
  font-size: 15px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.bs-root *, .bs-root *::before, .bs-root *::after { box-sizing: border-box; }
.bs-root :focus-visible { outline: 3px solid ${c.sea}; outline-offset: 2px; border-radius: 4px; }
.bs-root button { font: inherit; }

/* Masthead */
.bs-masthead { background: ${c.ink}; color: #fff; }
.bs-masthead-inner {
  max-width: 1320px; margin: 0 auto; padding: 28px 32px 26px;
  display: flex; flex-wrap: wrap; gap: 20px 40px; align-items: flex-end; justify-content: space-between;
}
.bs-brand { font-size: 14px; font-weight: 600; letter-spacing: 0.02em; color: #B9C8D6; margin: 0 0 10px; }
.bs-brand-mark { display: inline-block; width: 10px; height: 10px; background: ${c.sun}; margin-right: 8px; transform: rotate(45deg); }
.bs-title {
  margin: 0; font-family: ${font.serif}; font-weight: 400; font-size: clamp(30px, 4.2vw, 46px);
  line-height: 1.08; letter-spacing: -0.01em; max-width: 18ch;
}
.bs-lede { margin: 12px 0 0; color: #C9D5E0; max-width: 60ch; font-size: 15px; }
.bs-masthead-controls { display: flex; flex-direction: column; gap: 6px; min-width: 220px; }
.bs-masthead-controls label { font-size: 13px; color: #B9C8D6; }
.bs-select {
  appearance: none; -webkit-appearance: none;
  font: inherit; font-size: 15px; font-weight: 600; color: ${c.ink};
  background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%230E2233' stroke-width='2' fill='none'/%3E%3C/svg%3E") no-repeat right 14px center;
  border: 0; border-radius: 8px; padding: 10px 40px 10px 14px; cursor: pointer;
}
.bs-select:focus-visible { outline: 3px solid ${c.sun}; outline-offset: 2px; }
.bs-scale { display: flex; height: 6px; }
.bs-scale span { flex: 1; }

/* Page body */
.bs-main { flex: 1; width: 100%; max-width: 1320px; margin: 0 auto; padding: 24px 32px 40px; }

/* KPI strip: one surface, five cells */
.bs-kpis {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  background: ${c.surface}; border: 1px solid ${c.rule}; border-radius: 14px; margin: 0 0 24px;
  overflow: hidden;
}
.bs-kpi { min-width: 0; padding: 16px clamp(10px, 1.6vw, 20px) 18px; border-left: 1px solid ${c.rule}; margin-left: -1px; display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 4px; }
.bs-kpi dt { font-size: 13px; color: ${c.slate}; line-height: 1.35; }
.bs-kpi dd { margin: 0; font-size: clamp(20px, 2.6vw, 28px); white-space: nowrap; font-weight: 600; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; line-height: 1.1; }
.bs-kpi-accent dd { color: ${c.sea}; }

/* Map + card */
.bs-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 380px); gap: 24px; align-items: start; }
@media (max-width: 700px) { .bs-layout { grid-template-columns: 1fr; } .bs-masthead-inner, .bs-main { padding-left: 18px; padding-right: 18px; } }

.bs-panel { background: ${c.surface}; border: 1px solid ${c.rule}; border-radius: 14px; }
.bs-map-panel { position: relative; }
.bs-map-wrap { position: relative; }
.bs-map { width: 100%; height: auto; display: block; border-radius: 13px 13px 0 0; }
.bs-map-sat { background: ${c.inkSoft}; }
.bs-map-plain { background: ${c.seaTintLight}; }
.bs-barri { cursor: pointer; }
.bs-barri:focus { outline: none; }
.bs-barri:focus-visible { stroke: ${c.sun}; stroke-width: 4; }

.bs-segmented {
  position: absolute; top: 12px; left: 12px; z-index: 1;
  display: inline-flex; padding: 3px; gap: 2px; border-radius: 999px;
  background: rgba(255,255,255,0.92); box-shadow: 0 1px 2px rgba(14,34,51,0.18), 0 4px 14px rgba(14,34,51,0.14);
}
.bs-segmented button {
  border: 0; border-radius: 999px; padding: 6px 14px; font-size: 13px; font-weight: 600;
  background: transparent; color: ${c.ink}; cursor: pointer;
}
.bs-segmented button:hover { background: ${c.seaTint}; }
.bs-segmented button[aria-pressed="true"] { background: ${c.ink}; color: #fff; }
.bs-segmented button:focus-visible { outline-offset: 0; border-radius: 999px; }

.bs-map-foot { padding: 14px 18px 16px; border-top: 1px solid ${c.rule}; display: grid; gap: 10px; }
.bs-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.bs-legend-title { font-size: 13px; font-weight: 600; }
.bs-legend-scale { display: grid; grid-template-columns: repeat(6, minmax(44px, 1fr)); flex: 1 1 280px; max-width: 420px; }
.bs-legend-step { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: ${c.slate}; font-variant-numeric: tabular-nums; }
.bs-legend-swatch { height: 10px; }
.bs-legend-step:first-child .bs-legend-swatch { border-radius: 3px 0 0 3px; box-shadow: inset 0 0 0 1px ${c.rule}; }
.bs-legend-step:last-child .bs-legend-swatch { border-radius: 0 3px 3px 0; }
.bs-credits { margin: 0; font-size: 12px; color: ${c.mist}; line-height: 1.45; }

/* Tooltip */
.bs-tooltip {
  position: absolute; pointer-events: none; z-index: 3; width: 240px;
  background: ${c.ink}; color: #fff; border-radius: 10px; padding: 12px 14px;
  box-shadow: 0 10px 30px rgba(14,34,51,0.35); font-size: 13px; line-height: 1.45;
}
.bs-tooltip-name { font-family: ${font.serif}; font-size: 18px; line-height: 1.2; }
.bs-tooltip-district { color: #B9C8D6; margin-bottom: 8px; }
.bs-tooltip dl { margin: 0; display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; }
.bs-tooltip dt { color: #C9D5E0; }
.bs-tooltip dd { margin: 0; text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
.bs-tooltip-ratio { color: ${c.sun}; font-weight: 600; }
.bs-tooltip-hint { margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.16); color: #B9C8D6; }

/* Side column */
.bs-side { display: flex; flex-direction: column; gap: 20px; position: sticky; top: 16px; }

.bs-card { overflow: hidden; }
.bs-photo { margin: 0; }
.bs-photo-frame { position: relative; aspect-ratio: 16 / 10; background: ${c.inkSoft} center / cover no-repeat; }
.bs-photo-frame::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(14,34,51,0) 40%, rgba(14,34,51,0.85) 100%); }
.bs-photo-title { position: absolute; left: 20px; right: 20px; bottom: 16px; z-index: 1; color: #fff; }
.bs-photo figcaption, .bs-photo-credit { font-size: 11px; color: ${c.mist}; padding: 6px 20px 0; }
.bs-card-title { margin: 0; font-family: ${font.serif}; font-weight: 400; font-size: 30px; line-height: 1.1; letter-spacing: -0.01em; }
.bs-card-district { margin: 4px 0 0; font-size: 14px; color: inherit; opacity: 0.85; }
.bs-card-head { padding: 20px 20px 0; }
.bs-card-head .bs-card-district { color: ${c.slate}; opacity: 1; }
.bs-card-body { padding: 18px 20px 20px; display: grid; gap: 18px; }

.bs-stats { margin: 0; display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid ${c.rule}; }
.bs-stat { padding: 10px 0 10px; border-bottom: 1px solid ${c.rule}; display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 2px; }
.bs-stat:nth-child(odd) { padding-right: 12px; }
.bs-stat:nth-child(even) { padding-left: 14px; border-left: 1px solid ${c.rule}; }
.bs-stat dt { font-size: 12px; color: ${c.slate}; line-height: 1.3; }
.bs-stat dd { margin: 0; font-size: 19px; font-weight: 600; font-variant-numeric: tabular-nums; }

.bs-h3 { margin: 0 0 8px; font-size: 15px; font-weight: 700; color: ${c.ink}; }
.bs-says { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; color: ${c.inkSoft}; font-size: 14px; line-height: 1.5; }
.bs-says li { position: relative; padding-left: 18px; }
.bs-says li::before { content: ""; position: absolute; left: 2px; top: 0.55em; width: 7px; height: 7px; background: ${c.sea}; transform: rotate(45deg); }
.bs-means { margin: 0; padding: 2px 0 2px 14px; border-left: 3px solid ${c.sun}; font-family: ${font.serif}; font-size: 17px; line-height: 1.55; color: ${c.ink}; }

.bs-vote { display: grid; gap: 8px; }
.bs-button {
  width: 100%; min-height: 46px; border: 0; border-radius: 10px; padding: 10px 16px;
  background: ${c.sea}; color: #fff; font-weight: 700; font-size: 15px; cursor: pointer;
}
.bs-button:hover:not(:disabled) { background: #0C4A96; }
.bs-button:disabled { background: #6F8FB8; cursor: progress; }
.bs-vote-count { margin: 0; font-size: 13px; color: ${c.slate}; text-align: center; font-variant-numeric: tabular-nums; }
.bs-note { margin: 0; font-size: 14px; border-radius: 8px; padding: 10px 12px; }
.bs-note-ok { background: #E6F4EC; color: ${c.positive}; }
.bs-note-error { background: #FBEAEA; color: ${c.negative}; }

.bs-empty-card { padding: 28px 24px 26px; }
.bs-empty-card .bs-card-title { font-size: 26px; margin-bottom: 8px; }
.bs-empty-card p { margin: 0; color: ${c.slate}; max-width: 36ch; }
.bs-empty-keys { margin-top: 18px !important; display: flex; gap: 8px; flex-wrap: wrap; }
.bs-key { font-size: 12px; font-weight: 600; color: ${c.ink}; background: ${c.seaTint}; border-radius: 999px; padding: 4px 10px; }

.bs-ranking { padding: 18px 20px 16px; }
.bs-ranking-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; }
.bs-rank { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: 2px 10px; padding: 6px 0; }
.bs-rank-n { font-family: ${font.serif}; font-size: 18px; color: ${c.mist}; text-align: center; }
.bs-rank-name { background: none; border: 0; padding: 0; text-align: left; color: ${c.ink}; font-weight: 600; cursor: pointer; text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 3px; }
.bs-rank-name:hover { text-decoration-color: ${c.sea}; color: ${c.sea}; }
.bs-rank-votes { font-size: 13px; color: ${c.slate}; font-variant-numeric: tabular-nums; }
.bs-rank-bar { grid-column: 2 / 4; height: 4px; background: ${c.seaTint}; border-radius: 2px; overflow: hidden; }
.bs-rank-bar span { display: block; height: 100%; background: ${c.sea}; border-radius: 2px; }
.bs-muted { margin: 0; color: ${c.slate}; font-size: 14px; }
.bs-error-text { margin: 0; color: ${c.negative}; font-size: 14px; }

/* Loading and error screens */
.bs-skeleton { background: linear-gradient(90deg, #E2E8ED 0%, #EEF2F5 50%, #E2E8ED 100%); background-size: 200% 100%; border-radius: 14px; animation: bs-shimmer 1.4s ease-in-out infinite; }
@keyframes bs-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .bs-skeleton { animation: none; } }
.bs-status { padding: 28px; max-width: 640px; }
.bs-status h2 { margin: 0 0 8px; font-family: ${font.serif}; font-weight: 400; font-size: 26px; }
.bs-status p { margin: 0; color: ${c.slate}; }
.bs-status .bs-error-text { margin-top: 12px; padding: 10px 12px; background: #FBEAEA; border-radius: 8px; }
.bs-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;
