import { aggregations, breakout, defineQuery } from "@metabase/embedding-sdk-react/data-app";

import { barriVotes, barris, districts } from "./metabase.schema";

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
  aggregations: [aggregations.count({ name: "votes" })],
  breakouts: [breakout(barriVotes.fields.barriId)],
});
