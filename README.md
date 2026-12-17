# Barri Scout: a Metabase Data App

Built at the Claude + Metabase workshop (17 Dec 2026). The app is in `data_apps/barri-scout/`. Metabase serves it at `/apps/barri-scout`.

## The question
**Where in Barcelona would you live?** People in the room compare the 73 barris (neighbourhoods) on income, home values and tourist pressure, then vote. The app shows which barri is most popular.

## What the app does
- Interactive SVG map of the 73 barris, coloured by tourist flats per 1,000 residents, over ICGC satellite imagery. A toggle switches to "Colour only".
  - The sandbox blocks external `<img>`, so the tiles are fetched (the host is in `allowed_hosts`) and drawn as data URLs. See `src/useTiles.ts`.
  - Watch out: a Metabase export once dropped `allowed_hosts` from `data_app.yaml`, and an eval now checks it.
- Hover a barri for a tooltip with its stats. Click a barri to pin its card.
- The card shows a different photo for every barri: the lead image of its Catalan Wikipedia article, with author and licence.
  - Canyelles and el Coll have no usable photo, so they show an ICGC aerial close-up instead.
- A plain-language explanation: "what the data says" and "what it means for your vote".
  - These texts come from rules in `src/explain.ts`, which Claude wrote at build time.
  - The app makes no LLM call at runtime, because a bundle can't safely hold an API key.
- District filter. It dims the rest of the map and recomputes the KPIs.
- An "I'd live in …" button that inserts a row into `room.barri_votes`, plus a top-5 leaderboard.

## Metrics
Grain: barri (73 rows). Source: `pack_barris.barris`, published to the Library.

| Metric | Formula | Year |
|---|---|---|
| Residents | `population` | 2026 |
| Income per person, € | `income_per_person_eur` | 2023 (latest available) |
| Home value, €/m² | `cadastral_value_eur_m2` | 2026 |
| Tourist flats per 1,000 | `tourist_flats / population × 1000` | current HUT register, 2026 residents |
| Airbnb listings per 1,000 | `airbnb_listings / population × 1000` | Inside Airbnb, 17 Sep 2026 |
| Airbnb whole-flat price, € | median `price_eur` of **entire-home** listings only | 17 Sep 2026 |
| Votes | `count(*)` of `room.barri_votes` by `barri_id` | live |

How rates are aggregated:
- For a district or the whole city, rates are weighted by population: `Σ flats / Σ residents × 1000`.
- They are never an average of per-barri rates.
- "Typical barri" income is the median of the barri values.

## Data checks (SQL against `neondb`)
- `barris`: 73 rows, unique `id` and `name`, no null district. Checked against the raw tables:
  - tourist flats: 10,699 = 10,699;
  - Airbnb listings: 15,236 = 15,236;
  - no orphan rows.
- `barri_years` has no duplicate barri-year rows. Each measure has its own year range:
  - income: 2015–2023;
  - home value: 2018–2026;
  - population: 2015–2026.
- `airbnb_median_price_eur` covers entire homes only, which the table doesn't document. It is null for 8 barris. 2,626 listings have no price.
- App numbers checked with separate SQL queries:
  - city: 1,729,963 residents;
  - tourist flats per 1,000: 6.2;
  - Airbnb listings per 1,000: 8.8;
  - median barri income: €23,532;
  - Eixample: 17.7 tourist flats per 1,000;
  - el Raval: 4.9 tourist flats per 1,000, rank 23 of 73, €116 whole-flat median.

## Library metrics
Six Metabase metrics are in Library → Metrics (ids 136–141), each checked against SQL:
- Residents
- Tourist flats per 1,000 residents
- Airbnb listings per 1,000 residents
- Total tourist flats
- Total Airbnb listings
- Votes

The KPI strip reads them directly: the `cityKpis` and `districtKpis` questions aggregate `barris` with metrics 136–138, and the vote counts use the `Votes` metric. So the app and Metabase share one definition.
- Only "income per person, typical barri" is still computed in the app. It is a median over barris, and the Library has no metric for it.
- Evals check that the metric results equal independent SQL on the raw tables, for the city and for all 10 districts. They also check that the metrics equal the app's own `totals()`, which the explanations still use.

## Evals
`data_apps/barri-scout/src/evals.test.ts` checks the app's numbers and its generated explanations against independent SQL. The SQL computes from the **raw** tables (`tourist_flats`, `airbnb_listings`), not from the summary columns.
- Metrics:
  - city KPIs;
  - all 10 districts;
  - every barri's rate.
- Explanations, for all 73 barris:
  - no NaN, null or undefined in the text;
  - the quoted rate and rank match SQL;
  - the tourism label matches the ratio to the city rate;
  - the advice matches the label;
  - the Airbnb price is mentioned only when it exists.
- Map: exactly one shape per barri, and every shape's name matches the database.
- Photos: every barri has one, none repeats, each has a credit and licence, and each host is in `allowed_hosts`.

31 checks in total, all passing.

Run:
```bash
evals/refresh_fixtures.sh   # pull fresh data + expected values through `mb`
cd data_apps/barri-scout && npx vitest run
```
The first eval run found a real bug. Ranks were computed on the 1-decimal rate column, so tied barris got the wrong rank (e.g. Sant Genís dels Agudells was off by 5). The app now ranks on the exact rate `tourist_flats / population × 1000`.

## Sources
- Barri boundaries: Open Data BCN, "Unitats Administratives" (CC BY 4.0). Converted into `src/barriShapes.ts` (projected and simplified).
- Data: the workshop's `pack_barris` and `room` schemas.

## What I'd improve next
- Merge the unfinished branches:
  - `barri-trends-page`: a trends page from `barri_years`, with SQL checks and evals;
  - `barri-design`: a visual redesign.

  Both sessions stopped before they finished. Check that their branches were pushed.
- Access for the room: viewers need a Metabase account. Their group must be added in Data Studio → Data apps → Permissions, with data access to `pack_barris` and `room`.
- A second page with trends per barri from `barri_years`: income, home values and population over time.
- Layers you can switch: colour the map by income, home value or Airbnb price instead of tourism.
- One vote per person, and a "why" field (`reason`) in the vote form.
- Publish Library metrics, so the app's KPIs reuse governed definitions.
- Tests: a component test for the map, and an e2e test through the dev preview.
