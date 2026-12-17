#!/bin/bash
# Refreshes the eval fixtures from neondb through the Metabase CLI (no DB credentials needed).
# Usage: evals/refresh_fixtures.sh   (needs `mb auth login` as an admin)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p fixtures
q() { jq -n --arg q "$1" '{type:"native",database:2,native:{query:$q}}' | mb query --export-format json; }

# Input: the same 73 rows the app's barriStats question returns.
q "select id, name, district_id, population, income_per_person_eur, cadastral_value_eur_m2,
     tourist_flats, tourist_flats_per_1000, airbnb_listings, airbnb_listings_per_1000, airbnb_median_price_eur
   from pack_barris.barris order by id" > fixtures/barris.json

# Expected values, computed independently from the RAW tables, not the summary columns.
q "select
     (select sum(population) from pack_barris.barris) as residents,
     (select count(*) from pack_barris.tourist_flats) * 1000.0 / (select sum(population) from pack_barris.barris) as flats_per_1000,
     (select count(*) from pack_barris.airbnb_listings) * 1000.0 / (select sum(population) from pack_barris.barris) as airbnb_per_1000,
     (select percentile_cont(0.5) within group (order by income_per_person_eur) from pack_barris.barris) as median_income,
     (select percentile_cont(0.5) within group (order by cadastral_value_eur_m2) from pack_barris.barris) as median_cadastral" \
  > fixtures/expected_city.json

q "select d.id as district_id, p.residents, f.flats * 1000.0 / p.residents as flats_per_1000
   from pack_barris.districts d
   join (select district_id, sum(population) as residents from pack_barris.barris group by 1) p on p.district_id = d.id
   join (select b.district_id, count(*) as flats from pack_barris.tourist_flats t
         join pack_barris.barris b on b.id = t.barri_id group by 1) f on f.district_id = d.id
   order by 1" > fixtures/expected_districts.json

q "select b.id, count(t.id) * 1000.0 / b.population as flats_per_1000,
     rank() over (order by count(t.id) * 1000.0 / b.population desc) as flats_rank
   from pack_barris.barris b left join pack_barris.tourist_flats t on t.barri_id = b.id
   group by b.id, b.population order by b.id" > fixtures/expected_barris.json

# What the app shows: the Library metrics (136 Residents, 137 Tourist flats per 1,000, 138 Airbnb per 1,000),
# run as the same MBQL as the cityKpis / districtKpis questions. Evals check them against the SQL above.
m() { jq -n --argjson b "$1" '{type:"query",database:2,query:{"source-table":224,
  aggregation:[["metric",136],["metric",137],["metric",138]]}} | if $b then .query.breakout=$b else . end' | mb query --export-format json; }
m null > fixtures/metric_kpis_city.json
DISTRICT_FIELD=$(mb table fields 224 --json | jq '(.data // .)[] | select(.name=="district_id") | .id')
m "[[\"field\",$DISTRICT_FIELD,null]]" > fixtures/metric_kpis_districts.json

echo "fixtures refreshed"
