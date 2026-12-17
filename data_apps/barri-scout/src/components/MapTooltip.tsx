import { type Barri, flatsRate } from "../explain";
import { fmt } from "../lib/format";

const WIDTH = 240;

export function MapTooltip(props: {
  b: Barri;
  district?: string;
  votes: number;
  cityRate: number;
  x: number;
  y: number;
  boxWidth: number;
}) {
  const { b, district, votes, cityRate, x, y, boxWidth } = props;
  const rate = flatsRate(b);
  const flip = x + WIDTH + 14 > boxWidth && x > WIDTH;
  return (
    <div
      className="bs-tooltip"
      style={{ left: flip ? x - WIDTH - 14 : x + 14, top: y + 14 }}
      aria-hidden="true"
    >
      <div className="bs-tooltip-name">{b.name}</div>
      <div className="bs-tooltip-district">{district}</div>
      <dl>
        <dt>Tourist flats / 1,000</dt>
        <dd>
          {rate.toFixed(1)} <span className="bs-tooltip-ratio">({(rate / cityRate).toFixed(1)}× city)</span>
        </dd>
        <dt>Income / person (2023)</dt>
        <dd>€{fmt(b.income)}</dd>
        <dt>Home value (2026)</dt>
        <dd>€{fmt(b.cadastral)}/m²</dd>
        <dt>Residents</dt>
        <dd>{fmt(b.population)}</dd>
        <dt>Votes</dt>
        <dd>{votes}</dd>
      </dl>
      <div className="bs-tooltip-hint">Click to pin, read the story and vote</div>
    </div>
  );
}
