import { expect, test } from "@playwright/test";

test("map page shows barri data", async ({ page }) => {
  await page.goto("");
  await expect(page.getByRole("heading", { name: "Where in Barcelona would you live?" })).toBeVisible();
  await expect(page.getByText("Residents (2026)").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /^el Raval,/ })).toBeVisible();
});

test("pinning a barri shows its card and vote button", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: /^el Raval,/ }).click();
  await page.mouse.move(0, 0);
  await expect(page.getByRole("heading", { name: "el Raval" })).toBeVisible();
  await expect(page.getByRole("button", { name: "I'd live in el Raval" })).toBeVisible();
});
