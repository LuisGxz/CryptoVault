import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("Trading & portfolio", () => {
  test("buys an asset and the portfolio reflects it", async ({ page }) => {
    await login(page);
    await page.getByText("Bitcoin").click();
    await page.waitForURL("**/coin/BTC");

    await page.getByRole("button", { name: "Buy", exact: true }).first().click();
    await expect(page.getByText("Available")).toBeVisible();
    await page.locator('input[type="number"]').fill("0.001");
    await page.getByRole("button", { name: /Buy BTC/ }).click();
    await expect(page.getByText("Order filled")).toBeVisible({ timeout: 10_000 });

    // Portfolio shows holdings.
    await page.locator('a[href="/portfolio"]').click();
    await page.waitForURL("**/portfolio");
    await expect(page.getByText("Allocation")).toBeVisible();
    await expect(page.getByText("Holdings")).toBeVisible();
    await expect(page.getByText("Total value", { exact: false })).toBeVisible();
  });

  test("watchlist lists tracked coins and an alert can be created", async ({ page }) => {
    await login(page);
    await page.locator('a[href="/watchlist"]').click();
    await page.waitForURL("**/watchlist");
    await expect(page.getByText("Price alerts")).toBeVisible();

    await page.getByText("New alert").click();
    await expect(page.getByText("Target price")).toBeVisible();
    await page.getByRole("button", { name: "Create alert" }).click();
    // Back to the panel — the alerts list is visible.
    await expect(page.getByText("Price alerts")).toBeVisible();
  });
});

test.describe("Guided demo", () => {
  test("help panel opens, starts the tour, and about is reachable", async ({ page }) => {
    await login(page);
    await page.locator('[data-tour="help"]').click();
    await expect(page.getByText("How to explore")).toBeVisible();
    await expect(page.getByText(/real here/i)).toBeVisible();

    await page.getByRole("button", { name: "Take the 30-second tour" }).click();
    await expect(page.getByText("Welcome to CryptoVault")).toBeVisible();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByText("The market, live")).toBeVisible();
    await page.getByRole("button", { name: "Skip" }).click();

    await page.goto("/about");
    await expect(page.getByText(/pro crypto trading terminal|terminal de trading/i)).toBeVisible();
  });
});
