import { expect, it } from "vitest";

import { type Barri, explain, totals } from "./explain";

const b = (id: number, population: number, touristFlats: number, income: number, cadastral: number): Barri => ({
  id, name: `B${id}`, districtId: 1, population, income, cadastral, touristFlats,
  touristFlatsPer1000: (touristFlats / population) * 1000, airbnbListings: 0, airbnbPer1000: 0, airbnbMedianPrice: null,
});

it("weights per-1,000 rates by population, not by barri", () => {
  const t = totals([b(1, 1000, 50, 20000, 2000), b(2, 9000, 0, 20000, 2000)]);
  expect(t.touristFlatsPer1000).toBe(5); // 50 / 10,000 × 1000, not the 25 an average of rates gives
});

it("explains a high-tourism barri", () => {
  const all = [b(1, 1000, 50, 20000, 2000), b(2, 9000, 0, 20000, 2000)];
  const e = explain(all[0], all, totals(all));
  expect(e.data[0]).toMatch(/very high/);
  expect(e.forVoters).toMatch(/visitors/);
});
