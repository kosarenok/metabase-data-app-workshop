# Barri Scout

**Where in Barcelona would you live?** An interactive map of the city's 73 barris (neighbourhoods). Compare them on income, home values and tourist pressure, then vote for your favourite.

![Barri Scout: city KPIs above a satellite map of Barcelona's barris](docs/images/overview.jpg)

It is a [Metabase](https://www.metabase.com) Data App: a React app that runs inside Metabase and reads its data from there.

## Made at the Claude + Metabase workshop
This project was built at [Barcelona | Claude Workshop with Metabase](https://luma.com/claude-mlsk) on 17 December 2026. Claude Community Barcelona ran the evening together with Metabase, to show how Claude helps people explore data.

The app was built with Claude Code and the Metabase CLI (`mb`). The first version shipped during the workshop. The satellite map, photos, redesign and Library metrics came later the same evening.

## What the app does
![The el Raval card: photo, six stats and a plain-language summary beside the map](docs/images/barri-card.jpg)

- **Map.** The barris are coloured by tourist flats per 1,000 residents, over satellite imagery. A toggle switches to "Colour only".
- **Tooltip and card.** Hover a barri for its key stats, or click to pin its card. Every barri has its own image.
- **Explanation.** Each card says "What the data says" and "What it means for your vote". The texts come from rules in `src/explain.ts`. The app makes no LLM call at runtime, because a bundle can't safely hold an API key.
- **District filter.** It dims the rest of the map and updates the KPIs.
- **Voting.** The "I'd live in …" button adds a row to `room.barri_votes`. A top-5 list shows the most popular barris.

The app runs at `/apps/barri-scout` on the workshop's Metabase instance. You need an account there to open it.

## What's in the repo
| Path | Contents |
|---|---|
| `data_apps/barri-scout/` | The app: React, TypeScript and Vite. See its [README](data_apps/barri-scout/README.md) for setup and commands. |
| `evals/` | Expected values from independent SQL, and the script that refreshes them |
| `collections/`, `databases/` | Metabase content, written by Remote sync. Don't edit it by hand. `collections/main/examples/` is Metabase's own sample content. |
| `docs/images/` | Screenshots for this README |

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

26 evals, plus 5 unit and component tests. All pass.

Run:
```bash
evals/refresh_fixtures.sh   # pull fresh data + expected values through `mb`
cd data_apps/barri-scout && npx vitest run
```
The first eval run found a real bug. Ranks were computed on the 1-decimal rate column, so tied barris got the wrong rank (e.g. Sant Genís dels Agudells was off by 5). The app now ranks on the exact rate `tourist_flats / population × 1000`.

## Good to know
- The Data App sandbox blocks external `<img>` tags. Map tiles and photos are fetched from the `allowed_hosts` in `data_app.yaml` and drawn as data URLs. See `src/useTiles.ts`.
- A Metabase export once dropped `allowed_hosts` from `data_app.yaml`. An eval now checks it.

## Sources and credits
- **Data:** the workshop's `pack_barris` and `room` schemas, including the city's tourist flat register (HUT) and Inside Airbnb (17 Sep 2026).
- **Boundaries:** Open Data BCN, "Unitats Administratives" (CC BY 4.0), projected and simplified into `src/barriShapes.ts`.
- **Satellite imagery:** ICGC orthophoto (CC BY 4.0).
- **Photos:** Wikimedia Commons. The author and licence are shown under each photo and listed in `src/barriPhotos.ts`. Canyelles and el Coll use an ICGC aerial close-up.
- **Photo in the screenshot above:** el Raval by Enfo, Wikimedia Commons, CC BY-SA 3.0.

## What I'd improve next
- Finish the trends page: income, home values and population per barri over time, from `barri_years`. It was started but isn't in this repo yet.
- Let people colour the map by income, home value or Airbnb price.
- Allow one vote per person, and add a "why" field (`reason`) to the vote form.
- Run the end-to-end tests in `e2e/`. They are written but have never been run.
