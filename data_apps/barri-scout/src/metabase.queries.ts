import { breakout, defineQuery } from "@metabase/embedding-sdk-react/data-app";

import {
  barriVotes,
  barris,
  districts,
  metricAirbnbListingsPer1000Residents_138 as airbnbPer1000,
  metricTouristFlatsPer1000Residents_137 as touristFlatsPer1000,
  residents,
  votes,
} from "./metabase.schema";

// One row per barri (73 rows): every metric the map and the hover card show.
export const barriStats = defineQuery({
  entityId: "mcrZGmPNPFI8taua1uDiU",
  source: barris,
  fields: [
    barris.fields.id,
    barris.fields.name,
    barris.fields.districtId,
    barris.fields.population,
    barris.fields.incomePerPersonEur,
    barris.fields.cadastralValueEurM2,
    barris.fields.touristFlats,
    barris.fields.touristFlatsPer1000,
    barris.fields.airbnbListings,
    barris.fields.airbnbListingsPer1000,
    barris.fields.airbnbMedianPriceEur,
  ],
});

// The 10 districts, for the district names.
export const districtList = defineQuery({
  entityId: "Ek3Z2P5vjXJBog1OPJPkp",
  source: districts,
});

// Votes per barri, from the room's shared table.
export const votesByBarri = defineQuery({
  entityId: "n6GK0B6bqAXR-luoGXY4T",
  source: barriVotes,
  aggregations: [votes],
  breakouts: [breakout(barriVotes.fields.barriId)],
});

// KPIs come from the Library metrics (ids 136-138), so the app and Metabase share one definition.
// City: one row.
export const cityKpis = defineQuery({
  entityId: "KJpSOFYKCKpsEiIXshbo2",
  source: barris,
  aggregations: [residents, touristFlatsPer1000, airbnbPer1000],
});

// One row per district (10 rows); the app picks the selected district's row.
export const districtKpis = defineQuery({
  entityId: "fIf2MS0pbbcawCyOFuss6",
  source: barris,
  aggregations: [residents, touristFlatsPer1000, airbnbPer1000],
  breakouts: [breakout(barris.fields.districtId)],
});
