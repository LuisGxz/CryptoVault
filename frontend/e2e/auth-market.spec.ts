import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("Auth & market", () => {
  test("demo sign-in shows the live market table", async ({ page }) => {
    await login(page);
    await expect(page.getByText("Bitcoin")).toBeVisible();
    await expect(page.getByText("Ethereum")).toBeVisible();
    // The live ticker in the header shows BTC.
    await expect(page.locator("header").getByText("BTC")).toBeVisible();
  });

  test("invalid credentials are rejected", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("cv-tour-seen", "1"));
    await page.goto("/login");
    await page.getByPlaceholder("Email").fill("trader@cryptovault.app");
    await page.getByPlaceholder("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Invalid email or password.")).toBeVisible();
  });

  test("sorting and category filters work", async ({ page }) => {
    await login(page);
    await page.getByRole("button", { name: "L2" }).click();
    await expect(page.getByText("Polygon")).toBeVisible();
    await expect(page.getByText("Bitcoin")).toHaveCount(0); // BTC is L1, filtered out
  });

  test("opening a coin shows its candlestick chart", async ({ page }) => {
    await login(page);
    await page.getByText("Bitcoin").click();
    await page.waitForURL("**/coin/BTC");
    await expect(page.getByText("BTC/USD")).toBeVisible();
    await expect(page.getByText("24h High")).toBeVisible();
    // Lightweight-charts renders a canvas.
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 15_000 });
  });
});
