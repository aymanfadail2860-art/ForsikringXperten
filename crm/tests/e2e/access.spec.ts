import { expect, test } from "@playwright/test";
import { CRM, STAFF, login, q, staffContext } from "./helpers";

/**
 * Who gets in, and who sees what. The database enforces the same rules
 * (supabase/tests/crm_access.sql); these tests check the app on top of it.
 */

test("a guest is sent to login from every CRM page, including a guessed lead URL", async ({ page }) => {
  const [lead] = await q<{ id: string }>("select id from leads limit 1");
  for (const path of ["/", "/leads", "/koe", "/rapport", "/team", `/leads/${lead!.id}`, "/velkommen"]) {
    await page.goto(CRM + path);
    await expect(page, path).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Log ind" })).toBeVisible();
  }
});

test("the CRM is marked noindex and never cached", async ({ request }) => {
  const res = await request.get(`${CRM}/login`);
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  expect(res.headers()["cache-control"]).toContain("no-store");
  expect(await (await request.get(`${CRM}/robots.txt`)).text()).toContain("Disallow: /");
});

test("an account without a staff role is refused at login", async ({ page }) => {
  await page.goto(`${CRM}/login`);
  await page.getByLabel("E-mail").fill("kunde.uden.rolle@example.com");
  await page.getByLabel("Adgangskode").fill("demo-adgang-lokal");
  await page.getByRole("button", { name: "Log ind" }).click();
  await expect(page.getByText(/har ikke adgang til CRM/)).toBeVisible();
  await page.goto(`${CRM}/leads`);
  await expect(page).toHaveURL(/\/login/);
});

test("an advisor has no report or team pages, in the menu or by URL", async ({ page }) => {
  await login(page, STAFF.mette.email);
  await expect(page.getByRole("link", { name: "Rapport" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Team" })).toHaveCount(0);
  for (const path of ["/rapport", "/team"]) {
    await page.goto(CRM + path);
    await expect(page).toHaveURL(/\/\?fejl=kun-admin/);
  }
});

test("an advisor cannot open a colleague's lead, even with its URL", async ({ page }) => {
  const [lead] = await q<{ id: string; phone: string }>(
    "select id, phone from leads where assigned_to = $1 limit 1",
    [STAFF.jonas.id],
  );
  await login(page, STAFF.mette.email);
  await page.goto(`${CRM}/leads/${lead!.id}`);
  await expect(page.getByRole("heading", { name: "Leadet kan ikke åbnes" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(lead!.phone.slice(0, 4));
  // …and it is not in her overview either.
  await page.goto(`${CRM}/leads?closed=all&include_demo=1`);
  const owners = await q<{ n: number }>(
    "select count(*)::int as n from leads where assigned_to = $1",
    [STAFF.mette.id],
  );
  await expect(page.getByText(new RegExp(`^${owners[0]!.n} leads?`))).toBeVisible();
});

test("the shared queue shows no phone number, e-mail or comment", async ({ page }) => {
  const [lead] = await q<{ phone: string; email: string }>(
    "select phone, email from leads where assigned_to is null and status = 'new' limit 1",
  );
  await login(page, STAFF.mette.email);
  await page.goto(`${CRM}/koe`);
  await expect(page.getByRole("button", { name: "Tag lead" }).first()).toBeVisible();
  const text = await page.locator("main").innerText();
  expect(text).not.toContain(lead!.email);
  expect(text.replace(/\s/g, "")).not.toContain(lead!.phone);
});

test("a deactivated colleague loses access on the next click, with an open session", async ({ browser }) => {
  const jonas = await staffContext(browser, STAFF.jonas.email);
  await expect(jonas.page.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();

  const admin = await staffContext(browser, STAFF.admin.email);
  await admin.page.goto(`${CRM}/team`);
  const row = admin.page.locator("li", { hasText: STAFF.jonas.email });
  await row.getByRole("button", { name: "Deaktiver" }).click();
  await expect(row.getByText(/Adgangen er lukket/)).toBeVisible();

  await jonas.page.goto(`${CRM}/leads`);
  await expect(jonas.page).toHaveURL(/\/login\?fejl=adgang/);

  // Restore for the following tests.
  await admin.page.goto(`${CRM}/team`);
  await admin.page.locator("li", { hasText: STAFF.jonas.email }).getByRole("button", { name: "Genaktiver" }).click();
  await expect.poll(async () => (await q<{ a: boolean }>("select is_active as a from admin_users where id = $1", [STAFF.jonas.id]))[0]!.a).toBe(true);
  await jonas.ctx.close();
  await admin.ctx.close();
});
