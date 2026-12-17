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

export const barris = {
  /* metadata: { "description": "Barcelona's 73 barris with a latest-year summary of each measure.", "databaseName": "neondb", "schemaName": "pack_barris" } */
  type: "table",
  id: 224,
  name: "Barris",
  fields: {
    airbnbListings: {
      /* metadata: { "displayName": "Airbnb Listings", "description": "Airbnb listings in the latest Inside Airbnb scrape", "baseType": "type/Integer" } */
      type: "column",
      name: "airbnb_listings",
      slug: "airbnb_listings",
      jsType: "number",
      fieldId: 2247,
      tableId: 224
    },
    airbnbListingsPer1000: {
      /* metadata: { "displayName": "Airbnb Listings Per 1000", "description": "Airbnb listings per 1,000 residents", "baseType": "type/Decimal" } */
      type: "column",
      name: "airbnb_listings_per_1000",
      slug: "airbnb_listings_per_1000",
      jsType: "number",
      fieldId: 2248,
      tableId: 224
    },
    airbnbMedianPriceEur: {
      /* metadata: { "displayName": "Airbnb Median Price Eur", "description": "Median nightly price of whole-home Airbnb listings, €", "baseType": "type/Integer" } */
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
      /* metadata: { "displayName": "Cadastral Value Eur M2", "description": "Average cadastral value of homes, € per m², latest year", "baseType": "type/Integer" } */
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
      /* metadata: { "displayName": "Income Per Person Eur", "description": "Household disposable income per person, € per year, latest year", "baseType": "type/Integer", "semanticType": "type/Income" } */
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
      /* metadata: { "displayName": "Population", "description": "Residents on the latest register (1 January)", "baseType": "type/Integer" } */
      type: "column",
      name: "population",
      slug: "population",
      jsType: "number",
      fieldId: 2240,
      tableId: 224
    },
    touristFlats: {
      /* metadata: { "displayName": "Tourist Flats", "description": "Registered tourist flats (HUT licences)", "baseType": "type/Integer" } */
      type: "column",
      name: "tourist_flats",
      slug: "tourist_flats",
      jsType: "number",
      fieldId: 2245,
      tableId: 224
    },
    touristFlatsPer1000: {
      /* metadata: { "displayName": "Tourist Flats Per 1000", "description": "Registered tourist flats per 1,000 residents", "baseType": "type/Decimal" } */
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

export const schema = {
  schemaVersion: 3,
  generatedAt: "2026-12-17T19:08:23.404925148Z",
  metabase: {
    instanceUrl: "https://savory-abeam.metabaseapp.com"
  },
  tables: {
    barriVotes,
    barris,
    districts
  },
  metrics: { }
} as const;
