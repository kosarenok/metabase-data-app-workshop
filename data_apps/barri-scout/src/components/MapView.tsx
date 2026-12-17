import { useState } from "react";

import { BARRI_SHAPES, MAP_HEIGHT, MAP_WIDTH, TILE_ZOOM, TILES } from "../barriShapes";
import type { Barri } from "../explain";
import { colorFor, color } from "../styles";
import { useTiles } from "../useTiles";
import { Legend } from "./Legend";
import { MapTooltip } from "./MapTooltip";

export type Layer = "satellite" | "colour";

// Orthophoto tiles from the Institut Cartogràfic i Geològic de Catalunya (ICGC), CC BY 4.0.
// The host is listed in data_app.yaml's allowed_hosts.
const tileUrl = (x: number, y: number) =>
  `https://geoserveis.icgc.cat/icc_mapesmultibase/noutm/wmts/orto/GRID3857/${TILE_ZOOM}/${x}/${y}.jpeg`;

export function MapView(props: {
  byId: Map<number, Barri>;
  district: number | "all";
  districtNames: Map<number, string>;
  voteCounts: Map<number, number>;
  cityRate: number;
  activeId: number | null;
  hovered: number | null;
  onHover: (id: number | null) => void;
  onPin: (id: number) => void;
}) {
  const { byId, district, districtNames, voteCounts, cityRate, activeId, hovered, onHover, onPin } = props;
  const [layer, setLayer] = useState<Layer>("satellite");
  const [cursor, setCursor] = useState<{ x: number; y: number; w: number } | null>(null);
  const tileImages = useTiles(
    TILES.map((t) => tileUrl(t.x, t.y)),
    layer === "satellite",
  );
  const sat = layer === "satellite";
  const hoveredBarri = hovered != null ? byId.get(hovered) : undefined;

  return (
    <section className="bs-panel bs-map-panel" aria-label="Map of the barris">
      <div className="bs-map-wrap">
        <div role="group" aria-label="Map layer" className="bs-segmented">
          {(["satellite", "colour"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={layer === l} onClick={() => setLayer(l)}>
              {l === "satellite" ? "Satellite" : "Colour only"}
            </button>
          ))}
        </div>
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="group"
          aria-label="Map of Barcelona's barris coloured by tourist flats per 1,000 residents. Tab to a barri and press Enter to pin it."
          className={`bs-map ${sat ? "bs-map-sat" : "bs-map-plain"}`}
          onMouseLeave={() => {
            onHover(null);
            setCursor(null);
          }}
          onMouseMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            setCursor({ x: e.clientX - box.left, y: e.clientY - box.top, w: box.width });
          }}
        >
          {sat
            ? TILES.map((t) => {
                const src = tileImages[tileUrl(t.x, t.y)];
                return src ? <image key={`${t.x}-${t.y}`} href={src} x={t.left} y={t.top} width={256} height={256} /> : null;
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
                className="bs-barri"
                tabIndex={dim ? -1 : 0}
                role="button"
                aria-label={`${s.name}, ${districtNames.get(s.district) ?? ""}`}
                aria-pressed={isActive}
                fill={b ? colorFor(b.touristFlatsPer1000) : "#eee"}
                fillOpacity={sat ? (isActive ? 0.05 : dim ? 0 : 0.42) : dim ? 0.22 : 1}
                stroke={isActive ? (sat ? color.sun : color.ink) : "white"}
                strokeOpacity={sat && !isActive ? 0.75 : 1}
                strokeWidth={isActive ? 4 : 1.2}
                onMouseEnter={() => onHover(s.id)}
                onFocus={() => onHover(s.id)}
                onBlur={() => onHover(null)}
                onClick={() => onPin(s.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onPin(s.id);
                  }
                }}
              />
            );
          })}
          {/* Draw the active outline on top so neighbours don't cover it. */}
          {activeId != null
            ? BARRI_SHAPES.filter((s) => s.id === activeId).map((s) => (
                <path
                  key={`active-${s.id}`}
                  d={s.d}
                  fill="none"
                  stroke={sat ? color.sun : color.ink}
                  strokeWidth={4}
                  pointerEvents="none"
                />
              ))
            : null}
        </svg>
        {hoveredBarri && cursor ? (
          <MapTooltip
            b={hoveredBarri}
            district={districtNames.get(hoveredBarri.districtId)}
            votes={voteCounts.get(hoveredBarri.id) ?? 0}
            cityRate={cityRate}
            x={cursor.x}
            y={cursor.y}
            boxWidth={cursor.w}
          />
        ) : null}
      </div>
      <div className="bs-map-foot">
        <Legend />
        <p className="bs-credits">
          Imagery: ICGC orthophoto (CC BY 4.0). Boundaries: Open Data BCN (CC BY 4.0). Tourist flats: city register
          (HUT). Airbnb: Inside Airbnb, 17 Sep 2026.
        </p>
      </div>
    </section>
  );
}
