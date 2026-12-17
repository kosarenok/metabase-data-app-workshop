function pickFields<TFields extends object, TKey extends keyof TFields>(
  table: { fields: TFields },
  keys: readonly TKey[],
  options?: { sourceFieldId?: number },
): Pick<TFields, TKey> {
  return Object.fromEntries(keys.map((key) => {
    const field = table.fields[key] as { tableId?: number };
    if (options?.sourceFieldId == null) {
      return [key, field];
    }
    const { tableId, ...joinedField } = field;

    return [key, { ...joinedField, sourceFieldId: options.sourceFieldId }];
  })) as Pick<TFields, TKey>;
}

export const barriVotes = {
  /* metadata: { "databaseName": "neondb", "schemaName": "room", "tableName": "barri_votes" } */
  type: "table",
  id: 262,
  name: "Barri Votes",
  fields: {
    barriId: {
      /* metadata: { "displayName": "Barri ID", "baseType": "type/Integer", "semanticType": "type/FK" } */
      type: "column",
      name: "barri_id",
      slug: "barri_id",
      jsType: "number",
      fieldId: 2537,
      tableId: 262
    },
    createdAt: {
      /* metadata: { "displayName": "Created At", "baseType": "type/DateTimeWithLocalTZ" } */
      type: "column",
      name: "created_at",
      slug: "created_at",
      jsType: "Date",
      fieldId: 2540,
      tableId: 262
    },
    createdBy: {
      /* metadata: { "displayName": "Created By", "baseType": "type/Text" } */
      type: "column",
      name: "created_by",
      slug: "created_by",
      jsType: "string",
      fieldId: 2539,
      tableId: 262
    },
    id: {
      /* metadata: { "displayName": "ID", "baseType": "type/Integer", "semanticType": "type/PK" } */
      type: "column",
      name: "id",
      slug: "id",
      jsType: "number",
      fieldId: 2536,
      tableId: 262
    },
    reason: {
      /* metadata: { "displayName": "Reason", "baseType": "type/Text" } */
      type: "column",
      name: "reason",
      slug: "reason",
      jsType: "string",
      fieldId: 2538,
      tableId: 262
    }
  }
} as const;

export const barriYears = {
  /* metadata: { "description": "One row per barri per year. Not every measure exists for every year.", "databaseName": "neondb", "schemaName": "pack_barris", "tableName": "barri_years" } */
  type: "table",
  id: 223,
  name: "Barri Years",
  fields: {
    avgHomeSizeM2: {
      /* metadata: { "displayName": "Avg Home Size M2", "description": "Average home floor area, m²", "baseType": "type/Decimal" } */
      type: "column",
      name: "avg_home_size_m2",
      slug: "avg_home_size_m2",
      jsType: "number",
      fieldId: 2230,
      tableId: 223
    },
    barriId: {
      /* metadata: { "displayName": "Barri ID", "description": "Barri", "baseType": "type/Integer", "semanticType": "type/FK" } */
      type: "column",
      name: "barri_id",
      slug: "barri_id",
      jsType: "number",
      fieldId: 2224,
      tableId: 223
    },
    barriName: {
      /* metadata: { "displayName": "Barri Name", "description": "Barri name (copy, so region maps work without a join)", "baseType": "type/Text" } */
      type: "column",
      name: "barri_name",
      slug: "barri_name",
      jsType: "string",
      fieldId: 2231,
      tableId: 223
    },
    cadastralValueEurM2: {
      /* metadata: { "displayName": "Cadastral Value Eur M2", "description": "Average cadastral value of homes, € per m²", "baseType": "type/Integer" } */
      type: "column",
      name: "cadastral_value_eur_m2",
      slug: "cadastral_value_eur_m2",
      jsType: "number",
      fieldId: 2229,
      tableId: 223
    },
    id: {
      /* metadata: { "displayName": "ID", "description": "Year × 100 + barri id", "baseType": "type/Integer", "semanticType": "type/PK" } */
      type: "column",
      name: "id",
      slug: "id",
      jsType: "number",
      fieldId: 2223,
      tableId: 223
    },
    incomePerPersonEur: {
      /* metadata: { "displayName": "Income Per Person Eur", "description": "Household disposable income per person, € per year", "baseType": "type/Integer", "semanticType": "type/Income" } */
      type: "column",
      name: "income_per_person_eur",
      slug: "income_per_person_eur",
      jsType: "number",
      fieldId: 2228,
      tableId: 223
    },
    latitude: {
      /* metadata: { "displayName": "Latitude", "description": "Centre of the barri", "baseType": "type/Decimal", "semanticType": "type/Latitude" } */
      type: "column",
      name: "latitude",
      slug: "latitude",
      jsType: "number",
      fieldId: 2232,
      tableId: 223
    },
    longitude: {
      /* metadata: { "displayName": "Longitude", "description": "Centre of the barri", "baseType": "type/Decimal", "semanticType": "type/Longitude" } */
      type: "column",
      name: "longitude",
      slug: "longitude",
      jsType: "number",
      fieldId: 2233,
      tableId: 223
    },
    peoplePerKm2: {
      /* metadata: { "displayName": "People Per Km2", "description": "Population density", "baseType": "type/Integer" } */
      type: "column",
      name: "people_per_km2",
      slug: "people_per_km2",
      jsType: "number",
      fieldId: 2227,
      tableId: 223
    },
    population: {
      /* metadata: { "displayName": "Population", "description": "Residents on 1 January", "baseType": "type/Integer" } */
      type: "column",
      name: "population",
      slug: "population",
      jsType: "number",
      fieldId: 2226,
      tableId: 223
    },
    year: {
      /* metadata: { "displayName": "Year", "description": "Year", "baseType": "type/Integer" } */
      type: "column",
      name: "year",
      slug: "year",
      jsType: "number",
      fieldId: 2225,
      tableId: 223
    }
  }
} as const;

export const barris = {
  /* metadata: { "description": "Barcelona's 73 barris, one row per barri, with the latest value of each measure: population and cadastral value 2026, income 2023 (latest available), tourist flats from the current HUT register, Airbnb from the Inside Airbnb scrape of 17 Sep 2026. Aggregate rates as sum/sum (see the Library metrics), never as an average of the per-barri rate columns.", "databaseName": "neondb", "schemaName": "pack_barris" } */
  type: "table",
  id: 224,
  name: "Barris",
  fields: {
    airbnbListings: {
      /* metadata: { "displayName": "Airbnb Listings", "description": "Airbnb listings in the barri (all room types), Inside Airbnb scrape of 17 Sep 2026.", "baseType": "type/Integer" } */
      type: "column",
      name: "airbnb_listings",
      slug: "airbnb_listings",
      jsType: "number",
      fieldId: 2247,
      tableId: 224
    },
    airbnbListingsPer1000: {
      /* metadata: { "displayName": "Airbnb Listings Per 1000", "description": "Per-barri rate: airbnb_listings / population × 1000. Do not average across barris; for groups use the metric 'Airbnb listings per 1,000 residents' (population-weighted).", "baseType": "type/Decimal" } */
      type: "column",
      name: "airbnb_listings_per_1000",
      slug: "airbnb_listings_per_1000",
      jsType: "number",
      fieldId: 2248,
      tableId: 224
    },
    airbnbMedianPriceEur: {
      /* metadata: { "displayName": "Airbnb Median Price Eur", "description": "Median nightly price, €, of ENTIRE-HOME Airbnb listings only (private, shared and hotel rooms excluded), Inside Airbnb scrape of 17 Sep 2026. Null for 8 barris that have no priced entire-home listing.", "baseType": "type/Integer" } */
      type: "column",
      name: "airbnb_median_price_eur",
      slug: "airbnb_median_price_eur",
      jsType: "number",
      fieldId: 2249,
      tableId: 224
    },
    areaKm2: {
      /* metadata: { "displayName": "Area Km2", "description": "Area in km²", "baseType": "type/Decimal" } */
      type: "column",
      name: "area_km2",
      slug: "area_km2",
      jsType: "number",
      fieldId: 2239,
      tableId: 224
    },
    avgHomeSizeM2: {
      /* metadata: { "displayName": "Avg Home Size M2", "description": "Average home floor area, m², latest year", "baseType": "type/Decimal" } */
      type: "column",
      name: "avg_home_size_m2",
      slug: "avg_home_size_m2",
      jsType: "number",
      fieldId: 2244,
      tableId: 224
    },
    cadastralValueEurM2: {
      /* metadata: { "displayName": "Cadastral Value Eur M2", "description": "Average cadastral value of homes, € per m². Data year 2026.", "baseType": "type/Integer" } */
      type: "column",
      name: "cadastral_value_eur_m2",
      slug: "cadastral_value_eur_m2",
      jsType: "number",
      fieldId: 2243,
      tableId: 224
    },
    districtId: {
      /* metadata: { "displayName": "District ID", "description": "District", "baseType": "type/Integer", "semanticType": "type/FK" } */
      type: "column",
      name: "district_id",
      slug: "district_id",
      jsType: "number",
      fieldId: 2236,
      tableId: 224
    },
    id: {
      /* metadata: { "displayName": "ID", "description": "Barri code (1–73), as used by the city", "baseType": "type/Integer", "semanticType": "type/PK" } */
      type: "column",
      name: "id",
      slug: "id",
      jsType: "number",
      fieldId: 2234,
      tableId: 224
    },
    incomePerPersonEur: {
      /* metadata: { "displayName": "Income Per Person Eur", "description": "Household disposable income per person, € per year. Data year 2023 (latest available).", "baseType": "type/Integer", "semanticType": "type/Income" } */
      type: "column",
      name: "income_per_person_eur",
      slug: "income_per_person_eur",
      jsType: "number",
      fieldId: 2242,
      tableId: 224
    },
    latitude: {
      /* metadata: { "displayName": "Latitude", "description": "Centre of the barri", "baseType": "type/Decimal", "semanticType": "type/Latitude" } */
      type: "column",
      name: "latitude",
      slug: "latitude",
      jsType: "number",
      fieldId: 2237,
      tableId: 224
    },
    longitude: {
      /* metadata: { "displayName": "Longitude", "description": "Centre of the barri", "baseType": "type/Decimal", "semanticType": "type/Longitude" } */
      type: "column",
      name: "longitude",
      slug: "longitude",
      jsType: "number",
      fieldId: 2238,
      tableId: 224
    },
    name: {
      /* metadata: { "displayName": "Name", "description": "Barri name", "baseType": "type/Text", "semanticType": "type/Name" } */
      type: "column",
      name: "name",
      slug: "name",
      jsType: "string",
      fieldId: 2235,
      tableId: 224
    },
    peoplePerKm2: {
      /* metadata: { "displayName": "People Per Km2", "description": "Population density", "baseType": "type/Integer" } */
      type: "column",
      name: "people_per_km2",
      slug: "people_per_km2",
      jsType: "number",
      fieldId: 2241,
      tableId: 224
    },
    population: {
      /* metadata: { "displayName": "Population", "description": "Residents on the municipal register on 1 January 2026.", "baseType": "type/Integer" } */
      type: "column",
      name: "population",
      slug: "population",
      jsType: "number",
      fieldId: 2240,
      tableId: 224
    },
    touristFlats: {
      /* metadata: { "displayName": "Tourist Flats", "description": "Registered tourist flats (HUT licences) in the barri, current register (2026).", "baseType": "type/Integer" } */
      type: "column",
      name: "tourist_flats",
      slug: "tourist_flats",
      jsType: "number",
      fieldId: 2245,
      tableId: 224
    },
    touristFlatsPer1000: {
      /* metadata: { "displayName": "Tourist Flats Per 1000", "description": "Per-barri rate: tourist_flats / population × 1000. Do not average across barris; for groups use the metric 'Tourist flats per 1,000 residents' (population-weighted).", "baseType": "type/Decimal" } */
      type: "column",
      name: "tourist_flats_per_1000",
      slug: "tourist_flats_per_1000",
      jsType: "number",
      fieldId: 2246,
      tableId: 224
    }
  }
} as const;

export const districts = {
  /* metadata: { "description": "Barcelona's 10 districts.", "databaseName": "neondb", "schemaName": "pack_barris" } */
  type: "table",
  id: 225,
  name: "Districts",
  fields: {
    id: {
      /* metadata: { "displayName": "ID", "description": "District code (1–10)", "baseType": "type/Integer", "semanticType": "type/PK" } */
      type: "column",
      name: "id",
      slug: "id",
      jsType: "number",
      fieldId: 2250,
      tableId: 225
    },
    name: {
      /* metadata: { "displayName": "Name", "description": "District name", "baseType": "type/Text", "semanticType": "type/Name" } */
      type: "column",
      name: "name",
      slug: "name",
      jsType: "string",
      fieldId: 2251,
      tableId: 225
    }
  }
} as const;

export const metricAirbnbListingsPer1000Residents_138 = {
  /* metadata: { "entityId": "bCf73JOlVBavJR8Zu_Nhv", "description": "Airbnb listings per 1,000 residents, weighted by population. Formula: sum(airbnb_listings) / sum(population) × 1000. Grain: barri; for any group the ratio is recomputed as sum/sum within the group, never an average of the per-barri column airbnb_listings_per_1000. Data year: Inside Airbnb scrape of 17 Sep 2026, 2026 residents. Source: Library table pack_barris.barris (one row per barri, 73 rows). City value: 8.8.", "sourceTable": { "databaseName": "neondb", "schemaName": "pack_barris", "tableName": "barris" } } */
  type: "metric",
  id: 138,
  name: "Airbnb listings per 1,000 residents",
  sourceTableId: 224,
  mappedTableIds: [ 224 ],
  columns: [
    {
      /* metadata: { "displayName": "Airbnb listings per 1,000 residents", "baseType": "type/Float" } */
      type: "column",
      name: "airbnb_listings_per_1000",
      jsType: "number"
    }
  ],
  dimensions: {
    barris: /* @__PURE__ */ pickFields(barris, [ "airbnbListings", "airbnbListingsPer1000", "airbnbMedianPriceEur", "areaKm2", "avgHomeSizeM2", "cadastralValueEurM2", "districtId", "id", "incomePerPersonEur", "latitude", "longitude", "name", "peoplePerKm2", "population", "touristFlats", "touristFlatsPer1000" ])
  }
} as const;

export const residents = {
  /* metadata: { "entityId": "gHs_Xwx9RS4A0xZWV2HL0", "description": "Number of residents. Formula: sum(population). Grain: barri (one row per barri); sums to the city, a district, or any group of barris. Data year: 2026 municipal register (1 January). Source: Library table pack_barris.barris (one row per barri, 73 rows). City total: 1,729,963.", "sourceTable": { "databaseName": "neondb", "schemaName": "pack_barris", "tableName": "barris" } } */
  type: "metric",
  id: 136,
  name: "Residents",
  sourceTableId: 224,
  mappedTableIds: [ 224 ],
  columns: [
    {
      /* metadata: { "displayName": "Residents", "baseType": "type/Integer" } */
      type: "column",
      name: "residents",
      jsType: "number"
    }
  ],
  dimensions: {
    barris: /* @__PURE__ */ pickFields(barris, [ "airbnbListings", "airbnbListingsPer1000", "airbnbMedianPriceEur", "areaKm2", "avgHomeSizeM2", "cadastralValueEurM2", "districtId", "id", "incomePerPersonEur", "latitude", "longitude", "name", "peoplePerKm2", "population", "touristFlats", "touristFlatsPer1000" ])
  }
} as const;

export const totalAirbnbListings = {
  /* metadata: { "entityId": "hUEY6wl-O2ZQlPe3KFyAL", "description": "Number of Airbnb listings (all room types). Formula: sum(airbnb_listings). Grain: barri; sums to any group of barris. Data year: Inside Airbnb scrape of 17 Sep 2026. Source: Library table pack_barris.barris (one row per barri, 73 rows). City total: 15,236.", "sourceTable": { "databaseName": "neondb", "schemaName": "pack_barris", "tableName": "barris" } } */
  type: "metric",
  id: 140,
  name: "Total Airbnb listings",
  sourceTableId: 224,
  mappedTableIds: [ 224 ],
  columns: [
    {
      /* metadata: { "displayName": "Total Airbnb listings", "baseType": "type/Integer" } */
      type: "column",
      name: "airbnb_listings",
      jsType: "number"
    }
  ],
  dimensions: {
    barris: /* @__PURE__ */ pickFields(barris, [ "airbnbListings", "airbnbListingsPer1000", "airbnbMedianPriceEur", "areaKm2", "avgHomeSizeM2", "cadastralValueEurM2", "districtId", "id", "incomePerPersonEur", "latitude", "longitude", "name", "peoplePerKm2", "population", "touristFlats", "touristFlatsPer1000" ])
  }
} as const;

export const totalTouristFlats = {
  /* metadata: { "entityId": "FffGSfPGszxYpg5wcYGjl", "description": "Number of registered tourist flats (HUT licences). Formula: sum(tourist_flats). Grain: barri; sums to any group of barris. Data year: current HUT register (2026). Source: Library table pack_barris.barris (one row per barri, 73 rows). City total: 10,699.", "sourceTable": { "databaseName": "neondb", "schemaName": "pack_barris", "tableName": "barris" } } */
  type: "metric",
  id: 139,
  name: "Total tourist flats",
  sourceTableId: 224,
  mappedTableIds: [ 224 ],
  columns: [
    {
      /* metadata: { "displayName": "Total tourist flats", "baseType": "type/Integer" } */
      type: "column",
      name: "tourist_flats",
      jsType: "number"
    }
  ],
  dimensions: {
    barris: /* @__PURE__ */ pickFields(barris, [ "airbnbListings", "airbnbListingsPer1000", "airbnbMedianPriceEur", "areaKm2", "avgHomeSizeM2", "cadastralValueEurM2", "districtId", "id", "incomePerPersonEur", "latitude", "longitude", "name", "peoplePerKm2", "population", "touristFlats", "touristFlatsPer1000" ])
  }
} as const;

export const metricTouristFlatsPer1000Residents_137 = {
  /* metadata: { "entityId": "-aCkoOK7nXvyMqLLoZaIh", "description": "Registered tourist flats (HUT licences) per 1,000 residents, weighted by population. Formula: sum(tourist_flats) / sum(population) × 1000. Grain: barri; for any group (district, city, or a breakout) the ratio is recomputed as sum/sum within the group. It is NOT the average of the per-barri column tourist_flats_per_1000 (that average is 4.3 for the city, the weighted rate is 6.2). Data year: current HUT register, 2026 residents. Source: Library table pack_barris.barris (one row per barri, 73 rows).", "sourceTable": { "databaseName": "neondb", "schemaName": "pack_barris", "tableName": "barris" } } */
  type: "metric",
  id: 137,
  name: "Tourist flats per 1,000 residents",
  sourceTableId: 224,
  mappedTableIds: [ 224 ],
  columns: [
    {
      /* metadata: { "displayName": "Tourist flats per 1,000 residents", "baseType": "type/Float" } */
      type: "column",
      name: "tourist_flats_per_1000",
      jsType: "number"
    }
  ],
  dimensions: {
    barris: /* @__PURE__ */ pickFields(barris, [ "airbnbListings", "airbnbListingsPer1000", "airbnbMedianPriceEur", "areaKm2", "avgHomeSizeM2", "cadastralValueEurM2", "districtId", "id", "incomePerPersonEur", "latitude", "longitude", "name", "peoplePerKm2", "population", "touristFlats", "touristFlatsPer1000" ])
  }
} as const;

export const votes = {
  /* metadata: { "entityId": "VEsoytAov8FkMKhIJwWoW", "description": "Number of \"I'd live in …\" votes cast in the Barri Scout data app. Formula: count(*) of room.barri_votes. Grain: one row per vote (barri_id, reason, created_by, created_at); break out by barri_id for a per-barri leaderboard. Data year: live (rows are inserted by the app). Source: Library table room.barri_votes.", "sourceTable": { "databaseName": "neondb", "schemaName": "room", "tableName": "barri_votes" } } */
  type: "metric",
  id: 141,
  name: "Votes",
  sourceTableId: 262,
  mappedTableIds: [ 262 ],
  columns: [
    {
      /* metadata: { "displayName": "Votes", "baseType": "type/Integer", "semanticType": "type/Quantity" } */
      type: "column",
      name: "votes",
      jsType: "number"
    }
  ],
  dimensions: {
    barriVotes: /* @__PURE__ */ pickFields(barriVotes, [ "barriId", "createdAt", "createdBy", "id", "reason" ])
  }
} as const;

export const schema = {
  schemaVersion: 3,
  generatedAt: "2026-12-17T19:59:14.351742471Z",
  metabase: {
    instanceUrl: "https://savory-abeam.metabaseapp.com"
  },
  tables: {
    barriVotes,
    barriYears,
    barris,
    districts
  },
  metrics: {
    "airbnbListingsPer1,000Residents": metricAirbnbListingsPer1000Residents_138,
    residents,
    totalAirbnbListings,
    totalTouristFlats,
    "touristFlatsPer1,000Residents": metricTouristFlatsPer1000Residents_137,
    votes
  }
} as const;
