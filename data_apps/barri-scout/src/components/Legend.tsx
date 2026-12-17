import { choropleth } from "../styles";

export function Legend() {
  return (
    <div className="bs-legend">
      <span className="bs-legend-title" id="bs-legend-title">Tourist flats per 1,000 residents</span>
      <div className="bs-legend-scale" role="list" aria-labelledby="bs-legend-title">
        {choropleth.colors.map((c, i) => (
          <div key={c} className="bs-legend-step" role="listitem">
            <span className="bs-legend-swatch" style={{ background: c }} />
            {choropleth.labels[i]}
          </div>
        ))}
      </div>
    </div>
  );
}
