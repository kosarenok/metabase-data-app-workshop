export type Kpi = { label: string; value: string; accent?: boolean };

// One surface, five cells: the scope's headline numbers.
export function KpiStrip({ items, scopeName }: { items: Kpi[]; scopeName: string }) {
  return (
    <dl className="bs-kpis" aria-label={`Key numbers for ${scopeName}`}>
      {items.map((k) => (
        <KpiTile key={k.label} {...k} />
      ))}
    </dl>
  );
}

export function KpiTile({ label, value, accent }: Kpi) {
  return (
    <div className={accent ? "bs-kpi bs-kpi-accent" : "bs-kpi"}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
