import { defineConfig, devices } from "@playwright/test";

/**
 * The public demo (CRM_DATA_MODE=demo): an in-memory database with
 * fictitious data, no Supabase. Set DEMO_URL to test a deployed demo instead
 * of a local production build.
 */
const chromium = process.env.PLAYWRIGHT_CHROMIUM_PATH
  ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } }
  : {};
const base = process.env.DEMO_URL ?? "http://127.0.0.1:3300";

export default defineConfig({
  testDir: "./tests/demo",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  use: { baseURL: base, locale: "da-DK", timezoneId: "Europe/Copenhagen", trace: "off", ...chromium },
  projects: [{ name: "phone", use: { ...devices["iPhone 13"], browserName: "chromium", ...chromium } }],
  webServer: process.env.DEMO_URL
    ? undefined
    : {
        command: "npx next start -p 3300",
        url: "http://127.0.0.1:3300/demo",
        env: { CRM_DATA_MODE: "demo" },
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
