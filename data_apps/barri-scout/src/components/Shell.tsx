import type { ReactNode } from "react";

import { choropleth, css } from "../styles";

// The page frame: stylesheet, masthead and main column. Every state (loading, error, data) uses it.
export function Shell({ controls, children }: { controls?: ReactNode; children: ReactNode }) {
  return (
    <div className="bs-root">
      <style>{css}</style>
      <header className="bs-masthead">
        <div className="bs-masthead-inner">
          <div>
            <p className="bs-brand">
              <span className="bs-brand-mark" aria-hidden="true" />
              Barri Scout
            </p>
            <h1 className="bs-title">Where in Barcelona would you live?</h1>
            <p className="bs-lede">
              Hover a barri to see its numbers, click to pin it, then vote.
            </p>
          </div>
          {controls ? <div className="bs-masthead-controls">{controls}</div> : null}
        </div>
        <div className="bs-scale" aria-hidden="true">
          {choropleth.colors.map((c) => (
            <span key={c} style={{ background: c }} />
          ))}
        </div>
      </header>
      <main className="bs-main">{children}</main>
    </div>
  );
}

export function DistrictSelect(props: {
  value: number | "all";
  districts: [number, string][];
  onChange: (v: number | "all") => void;
}) {
  return (
    <>
      <label htmlFor="bs-district">District</label>
      <select
        id="bs-district"
        className="bs-select"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value === "all" ? "all" : Number(e.target.value))}
      >
        <option value="all">All of Barcelona</option>
        {props.districts.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </>
  );
}

export function LoadingScreen() {
  return (
    <Shell>
      <p className="bs-sr-only" role="status">Loading Barcelona…</p>
      <div className="bs-skeleton" style={{ height: 86, marginBottom: 24 }} aria-hidden="true" />
      <div className="bs-layout" aria-hidden="true">
        <div className="bs-skeleton" style={{ aspectRatio: "1049 / 1199", maxHeight: 640 }} />
        <div className="bs-skeleton" style={{ height: 420 }} />
      </div>
    </Shell>
  );
}

export function ErrorScreen({ message }: { message: string }) {
  return (
    <Shell>
      <section className="bs-panel bs-status" role="alert">
        <h2>The barri data didn't load</h2>
        <p>Metabase answered with an error. Reload the app to try again; if it persists, check that the barris tables are published.</p>
        <p className="bs-error-text">{message}</p>
      </section>
    </Shell>
  );
}
