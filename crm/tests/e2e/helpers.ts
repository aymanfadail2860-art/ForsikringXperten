import { expect, type Browser, type BrowserContext, type Page } from "@playwright/test";
import pg from "pg";

export const CRM = "http://127.0.0.1:3200";
export const SITE = "http://127.0.0.1:3101";
export const PASSWORD = "demo-adgang-lokal";

export const STAFF = {
  admin: { id: "0d000000-0000-4000-8000-0000000000a1", email: "demo.admin@example.com", name: "Sofie Admin" },
  mette: { id: "0d000000-0000-4000-8000-0000000000b1", email: "demo.mette@example.com", name: "Mette Holm" },
  jonas: { id: "0d000000-0000-4000-8000-0000000000b2", email: "demo.jonas@example.com", name: "Jonas Berg" },
};

export const db = new pg.Pool({
  connectionString: process.env.CRM_LOCAL_DATABASE_URL ?? "postgres://postgres@localhost/crm_e2e?host=/tmp&port=5499",
});

export async function q<T = Record<string, unknown>>(sql: string, values: unknown[] = []): Promise<T[]> {
  return (await db.query(sql, values)).rows as T[];
}

export async function login(page: Page, email: string) {
  await page.goto(`${CRM}/login`);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Adgangskode").fill(PASSWORD);
  await page.getByRole("button", { name: "Log ind" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

export async function staffContext(browser: Browser, email: string, opts: Parameters<Browser["newContext"]>[0] = {}) {
  const ctx: BrowserContext = await browser.newContext({ locale: "da-DK", timezoneId: "Europe/Copenhagen", ...opts });
  const page = await ctx.newPage();
  await login(page, email);
  return { ctx, page };
}

/** A new lead exactly as the website's intake stores one (anon role). */
export async function submitAsWebsite(p: Record<string, unknown>): Promise<string> {
  const c = await db.connect();
  try {
    await c.query("begin");
    await c.query("set local role anon");
    const r = await c.query("select submit_lead(p => $1::jsonb) as r", [JSON.stringify(p)]);
    await c.query("commit");
    return r.rows[0].r.lead_id;
  } finally {
    c.release();
  }
}

export async function acceptCookies(page: Page) {
  const accept = page.getByRole("button", { name: "Accepter alle" });
  try {
    await accept.waitFor({ state: "visible", timeout: 8_000 });
    await accept.click();
  } catch {
    // already decided
  }
}

export const shot = (page: Page, name: string, fullPage = true) =>
  process.env.CRM_SHOTS ? page.screenshot({ path: `${process.env.CRM_SHOTS}/${name}.png`, fullPage }) : Promise.resolve();
