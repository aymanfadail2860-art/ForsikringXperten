import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { CRM, SITE, STAFF, acceptCookies, q, staffContext } from "./helpers";

/**
 * All five ways into the CRM from the website, through the real site, its
 * /api/leads route and supabase-js, into the database — and out again in the
 * CRM for an authorised colleague.
 */

async function fill(form: ReturnType<Page["locator"]>, p: { name: string; phone: string; email: string; company?: string }) {
  await form.getByLabel("Navn").fill(p.name);
  await form.getByLabel("Telefon").fill(p.phone);
  await form.getByLabel("E-mail").fill(p.email);
  if (p.company) await form.getByLabel("Virksomhed").fill(p.company);
  await form.getByRole("checkbox").check();
}

const run = Date.now().toString().slice(-5);
const person = (n: number, company?: string) => ({
  name: `Femvej${n} Test${run}`,
  phone: `6${n}${run}`.padEnd(8, "0").slice(0, 8),
  email: `femvej${n}.${run}@example.com`,
  company,
});

// The site rate-limits per client address (5 per 10 minutes). Each test is
// one visitor with its own address.
let visitor = 0;
const ip = () => `10.8.${Number(run) % 250}.${++visitor}`;

test("the five forms each store one lead with source, segment, campaign and submission id", async ({ page, request }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": ip() });
  const sent: { source: string; segment: string; phone: string; campaign: string | null }[] = [];

  // 1. Front page "Bliv ringet op" — the customer chooses the segment.
  await page.goto(`${SITE}/?utm_source=facebook&utm_campaign=forside-nov`);
  await acceptCookies(page);
  let form = page.locator("#ring-op form");
  await form.scrollIntoViewIfNeeded();
  const p1 = person(1);
  await fill(form, p1);
  await form.getByRole("radio", { name: "Erhverv" }).check();
  await form.getByRole("button", { name: "Ring mig op" }).click();
  await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
  sent.push({ source: "ring_op_forside", segment: "erhverv", phone: p1.phone, campaign: "forside-nov" });

  // 2. /privat
  await page.goto(`${SITE}/privat`);
  form = page.locator("#ring-op form");
  await form.scrollIntoViewIfNeeded();
  const p2 = person(2);
  await fill(form, p2);
  await form.getByRole("button", { name: "Ring mig op" }).click();
  await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
  sent.push({ source: "ring_op_privat", segment: "privat", phone: p2.phone, campaign: "forside-nov" });

  // 3. /erhverv
  await page.goto(`${SITE}/erhverv`);
  form = page.locator("#ring-op form");
  await form.scrollIntoViewIfNeeded();
  const p3 = person(3, "Femvej ApS");
  await fill(form, p3);
  await form.getByRole("button", { name: "Kontakt mig om erhverv" }).click();
  await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
  sent.push({ source: "ring_op_erhverv", segment: "erhverv", phone: p3.phone, campaign: "forside-nov" });

  // 4. The savings calculator
  await page.goto(`${SITE}/#beregner`);
  const calc = page.locator("#beregner");
  await calc.getByRole("button", { name: /^privat/i }).click();
  await calc.getByRole("button", { name: "Videre" }).click();
  await calc.getByRole("button", { name: "Bil", exact: true }).click();
  await calc.getByRole("button", { name: "Indbo", exact: true }).click();
  await calc.getByRole("button", { name: "Videre" }).click();
  await calc.getByRole("button", { name: "Se min besparelse" }).click();
  const p4 = person(4);
  await fill(calc.locator("form"), p4);
  await calc.locator("form").getByRole("button", { name: /Send og få min besparelse/ }).click();
  await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
  sent.push({ source: "beregner", segment: "privat", phone: p4.phone, campaign: "forside-nov" });

  // 5. The forsikringstjek, through the same /api/leads route it posts to.
  const p5 = person(5);
  const res = await request.post(`${SITE}/api/leads`, {
    headers: { "x-forwarded-for": ip() },
    data: {
      leadType: "privat",
      selectedProducts: ["bilforsikring"],
      primaryGoal: "begge",
      firstName: p5.name.split(" ")[0],
      lastName: p5.name.split(" ")[1],
      phone: p5.phone,
      email: p5.email,
      preferredContact: "ring",
      consent: true,
      submissionId: randomUUID(),
      attribution: { utm_source: "google", utm_campaign: "brand-test", gclid: "g.e2e" },
    },
  });
  expect(res.status()).toBe(200);
  sent.push({ source: "forsikringstjek", segment: "privat", phone: p5.phone, campaign: "brand-test" });

  for (const s of sent) {
    const rows = await q<{ form_source: string; lead_type: string; utm_campaign: string | null; submission_id: string; is_demo: boolean }>(
      "select form_source, lead_type, utm_campaign, submission_id, is_demo from leads where phone = $1",
      [s.phone],
    );
    expect(rows, s.source).toHaveLength(1);
    expect(rows[0]).toMatchObject({ form_source: s.source, lead_type: s.segment, is_demo: true });
    expect(rows[0]!.submission_id).toMatch(/^[0-9a-f-]{36}$/);
  }
  // Campaign data follows the visitor's first touch on the site.
  const [first] = await q<{ utm_campaign: string }>("select utm_campaign from leads where phone = $1", [p1.phone]);
  expect(first!.utm_campaign).toBe("forside-nov");

  // An authorised colleague finds all five.
  const admin = await staffContext(page.context().browser()!, STAFF.admin.email);
  await admin.page.goto(`${CRM}/leads?q=Test${run}&include_demo=1&advisor=unassigned`);
  await expect(admin.page.getByText(/^5 leads/)).toBeVisible();
  await admin.ctx.close();
});

test("the same submission sent twice is one lead; the CRM's fields cannot be set from outside", async ({ request }) => {
  const submissionId = randomUUID();
  const body = {
    form: "callback",
    formSource: "ring_op_privat",
    leadType: "privat",
    name: `Dobbelt Test${run}`,
    phone: `7${run}123`.slice(0, 8),
    email: `dobbelt.${run}@example.com`,
    consent: true,
    submissionId,
    // Not part of the form; must be ignored all the way down.
    status: "won",
    assigned_to: STAFF.mette.id,
  };
  const headers = { "x-forwarded-for": ip() };
  const a = await (await request.post(`${SITE}/api/leads`, { data: body, headers })).json();
  const b = await (await request.post(`${SITE}/api/leads`, { data: body, headers })).json();
  expect(a.ok && b.ok).toBe(true);
  expect(b.leadId).toBe(a.leadId);
  const rows = await q<{ status: string; assigned_to: string | null }>(
    "select status, assigned_to from leads where submission_id = $1",
    [submissionId],
  );
  expect(rows).toEqual([{ status: "new", assigned_to: null }]);
});
