import { defineConfig, devices } from "@playwright/test";

/**
 * E2E config. The Next dev server is started automatically. The backend API (http://localhost:4014)
 * must be running separately (it needs PostgreSQL + Redis), e.g.
 *   docker compose up -d
 *   cd ../backend && npm run dev
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "line" : "list",
  timeout: 45_000,
  use: {
    baseURL: "http://localhost:3014",
    locale: "en-US",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3014",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
