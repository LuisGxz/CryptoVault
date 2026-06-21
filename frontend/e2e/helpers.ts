import { Page, expect } from "@playwright/test";

/** Sign in via the demo account; suppress the auto-tour for deterministic runs. */
export async function login(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("cv-tour-seen", "1");
      localStorage.setItem("cv-lang", "en");
    } catch {
      /* ignore */
    }
  });
  await page.goto("/login");
  await page.getByText("trader@cryptovault.app").click();
  await page.waitForURL("http://localhost:3014/", { timeout: 20_000 });
  // Markets table renders once the WS snapshot arrives.
  await expect(page.getByText("Bitcoin")).toBeVisible({ timeout: 15_000 });
}
