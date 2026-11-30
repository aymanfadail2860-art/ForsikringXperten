import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests for the CRM — LOCAL TEST SETUP:
 *
 *   database  local Postgres built from supabase/migrations (scripts/local-db.sh)
 *   CRM       production build, CRM_DATA_MODE=localpg (same SQL, emulated login)
 *   website   production build of the real site, pointed at tests/support/
 *             rest-shim.mjs, which answers submit_lead like Supabase's REST API
 *
 * Before running: build the site with the shim address (see crm/README.md).
 */
const LOCAL_DB = process.env.CRM_LOCAL_DATABASE_URL ?? "postgres://postgres@localhost/crm_e2e?host=/tmp&port=5499";
const chromium = process.env.PLAYWRIGHT_CHROMIUM_PATH
  ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } }
  : {};

const crmEnv = {
  CRM_DATA_MODE: "localpg",
  CRM_LOCAL_DATABASE_URL: LOCAL_DB,
  CRM_LOCAL_PASSWORD: "demo-adgang-lokal",
  CRM_LOCAL_SECRET: "lokal-test-hemmelighed-kun-til-test",
};

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  globalSetup: "./tests/e2e/global-setup.ts",
  use: {
    baseURL: "http://127.0.0.1:3200",
    locale: "da-DK",
    timezoneId: "Europe/Copenhagen",
    trace: "off",
    ...chromium,
  },
  projects: [{ name: "crm", use: { ...devices["Desktop Chrome"], ...chromium } }],
  webServer: [
    {
      command: "node tests/support/rest-shim.mjs",
      port: 54399,
      env: { CRM_LOCAL_DATABASE_URL: LOCAL_DB, PORT: "54399" },
      reuseExistingServer: true,
    },
    {
      command: "npx next start -p 3200",
      url: "http://127.0.0.1:3200/login",
      env: crmEnv,
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: "npx next start -p 3101",
      cwd: "..",
      url: "http://127.0.0.1:3101/",
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
