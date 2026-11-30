import { randomUUID } from "node:crypto";
import { devices, expect, test } from "@playwright/test";
import { CRM, SITE, STAFF, acceptCookies, q, shot, staffContext, submitAsWebsite } from "./helpers";

const consent = { consent: true, consent_text: "Jeg accepterer …", score: 30, temperature: "low", score_factors: [], scoring_version: 1 };

test("two advisors take the same lead at the same moment: exactly one gets it", async ({ browser }) => {
  const id = await submitAsWebsite({
    ...consent,
    submission_id: randomUUID(),
    form_source: "ring_op_privat",
    lead_type: "privat",
    first_name: "Samtidig",
    last_name: "Testsen",
    phone: "11223344",
    email: "samtidig@example.com",
  });
  const mette = await staffContext(browser, STAFF.mette.email);
  const jonas = await staffContext(browser, STAFF.jonas.email);
  for (const p of [mette.page, jonas.page]) await p.goto(`${CRM}/koe`);
  const button = (p: typeof mette.page) => p.locator("li", { hasText: "Samtidig" }).getByRole("button", { name: "Tag lead" });
  await Promise.all([button(mette.page).click(), button(jonas.page).click()]);

  await expect
    .poll(async () => (await q<{ a: string | null }>("select assigned_to as a from leads where id = $1", [id]))[0]!.a)
    .not.toBeNull();
  const [row] = await q<{ a: string }>("select assigned_to as a from leads where id = $1", [id]);
  const [claims] = await q<{ n: number }>(
    "select count(*)::int as n from lead_events where lead_id = $1 and event_type = 'claimed'",
    [id],
  );
  expect(claims!.n).toBe(1);
  const [winner, loser] = row!.a === STAFF.mette.id ? [mette.page, jonas.page] : [jonas.page, mette.page];
  await expect(winner).toHaveURL(new RegExp(`/leads/${id}`));
  await expect(loser.getByText(/har allerede taget leadet/)).toBeVisible();
  await mette.ctx.close();
  await jonas.ctx.close();
});

test("overdue follow-ups are red under Forfaldne; later today is under Dagens opkald", async ({ browser }) => {
  const [late, soon] = await q<{ id: string; first_name: string }>(
    "select id, first_name from leads where assigned_to = $1 and status not in ('won','lost') order by created_at limit 2",
    [STAFF.mette.id],
  );
  await q("update leads set next_follow_up_at = now() - interval '5 minutes' where id = $1", [late!.id]);
  // Later today in Copenhagen (or, close to midnight, a minute from now).
  await q(
    `update leads set next_follow_up_at = least(now() + interval '1 hour',
        ((date_trunc('day', now() at time zone 'Europe/Copenhagen') + interval '1 day' - interval '1 minute') at time zone 'Europe/Copenhagen'))
     where id = $1`,
    [soon!.id],
  );
  const { ctx, page } = await staffContext(browser, STAFF.mette.email);
  const overdue = page.locator("section", { has: page.getByRole("heading", { name: "Forfaldne opfølgninger" }) });
  const today = page.locator("section", { has: page.getByRole("heading", { name: "Dagens opkald" }) });
  await expect(overdue.locator("li", { hasText: late!.first_name })).toContainText("over tiden");
  await expect(today.locator("li", { hasText: soon!.first_name })).toBeVisible();
  await ctx.close();
});

test("an administrator moves a lead to a colleague; the old owner loses it", async ({ browser }) => {
  const [lead] = await q<{ id: string }>(
    "select id from leads where assigned_to = $1 and status not in ('won','lost') order by created_at desc limit 1",
    [STAFF.mette.id],
  );
  const admin = await staffContext(browser, STAFF.admin.email);
  await admin.page.goto(`${CRM}/leads/${lead!.id}`);
  await admin.page.getByLabel("Ansvarlig rådgiver").selectOption({ label: STAFF.jonas.name });
  await admin.page.getByRole("button", { name: "Tildel" }).click();
  await expect(admin.page.getByText("Leadet er tildelt.")).toBeVisible();
  await expect(admin.page.locator("#h-log + ol")).toContainText("Tildeling ændret");

  const mette = await staffContext(browser, STAFF.mette.email);
  await mette.page.goto(`${CRM}/leads/${lead!.id}`);
  await expect(mette.page.getByRole("heading", { name: "Leadet kan ikke åbnes" })).toBeVisible();
  await admin.ctx.close();
  await mette.ctx.close();
});

test("invitation: link, own password, then work — a plain account cannot reach this", async ({ browser }) => {
  const admin = await staffContext(browser, STAFF.admin.email);
  await admin.page.goto(`${CRM}/team`);
  await admin.page.getByLabel("Navn").fill("Nina Ny");
  await admin.page.getByLabel("E-mail").fill("demo.nina@example.com");
  await admin.page.getByRole("button", { name: "Opret invitation" }).click();
  const link = await admin.page.getByLabel("Link").inputValue();
  expect(link).toContain("/auth/confirm?");

  const nina = await browser.newContext();
  const page = await nina.newPage();
  await page.goto(link);
  await expect(page.getByRole("heading", { name: "Velkommen, Nina" })).toBeVisible();
  await page.getByLabel("Ny adgangskode").fill("en-lang-adgangskode");
  await page.getByLabel("Gentag adgangskoden").fill("en-lang-adgangskode");
  await page.getByRole("button", { name: /Gem og gå/ }).click();
  await expect(page.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Team" })).toHaveCount(0);
  const [row] = await q<{ role: string; invited_by: string }>("select role, invited_by from admin_users where email = 'demo.nina@example.com'");
  expect(row).toEqual({ role: "advisor", invited_by: STAFF.admin.id });
  await nina.close();
  await admin.ctx.close();
});

/**
 * The whole way, as the brief describes it: a fictitious customer fills in
 * the form on the website, the lead is stored once, an advisor finds it,
 * takes it, writes "ring fredag kl. 10" on the phone, and later closes it as
 * won with premium and commission. Then the report counts it.
 */
test("from website form to won customer", async ({ browser }) => {
  const runId = Date.now().toString().slice(-6);
  const name = `Bent Bager ${runId}`;
  const phone = `5${runId.padStart(7, "0")}`.slice(0, 8);

  // 1. The customer, on the real website (mobile).
  const site = await browser.newContext({
    ...devices["iPhone 13"],
    locale: "da-DK",
    // Its own client address, so the site's per-address rate limit sees one visitor.
    extraHTTPHeaders: { "x-forwarded-for": `10.9.${Number(runId) % 250}.1` },
  });
  const sp = await site.newPage();
  await sp.goto(`${SITE}/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=erhverv-nov&fbclid=fb.e2e`);
  await acceptCookies(sp);
  const form = sp.locator("#ring-op form");
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel("Navn").fill(name);
  await form.getByLabel("Telefon").fill(phone);
  await form.getByLabel("E-mail").fill(`bent.${runId}@example.com`);
  await form.getByLabel("Virksomhed").fill("Bents Bageri ApS");
  await form.getByRole("checkbox").check();
  await shot(sp, "01-hjemmeside-formular", false);
  await form.getByRole("button", { name: "Kontakt mig om erhverv" }).dblclick();
  await expect(sp.getByText("Tak for din henvendelse")).toBeVisible();
  await shot(sp, "02-hjemmeside-tak", false);
  await site.close();

  const rows = await q<{ id: string; form_source: string; lead_type: string; utm_campaign: string; fbclid: string; submission_id: string; status: string; assigned_to: string | null }>(
    "select id, form_source, lead_type, utm_campaign, fbclid, submission_id, status, assigned_to from leads where phone = $1",
    [phone],
  );
  expect(rows).toHaveLength(1); // a double tap stored one lead
  const lead = rows[0]!;
  expect(lead).toMatchObject({ form_source: "ring_op_erhverv", lead_type: "erhverv", utm_campaign: "erhverv-nov", fbclid: "fb.e2e", status: "new", assigned_to: null });
  expect(lead.submission_id).toMatch(/^[0-9a-f-]{36}$/);

  // 2. The advisor, on her phone between meetings.
  const mette = await staffContext(browser, STAFF.mette.email, { ...devices["iPhone 13"] });
  const mp = mette.page;
  await mp.goto(`${CRM}/koe`);
  const item = mp.locator("li", { hasText: "Bent" });
  await expect(item).toContainText("Bents Bageri ApS");
  await expect(item).toContainText("erhverv-nov");
  await shot(mp, "03-crm-koe-mobil");
  await item.getByRole("button", { name: "Tag lead" }).click();
  await expect(mp).toHaveURL(new RegExp(`/leads/${lead.id}`));
  await expect(mp.getByRole("link", { name: /Ring \d\d \d\d/ })).toHaveAttribute("href", `tel:+45${phone}`);
  await expect(mp.locator("#h-source").locator("..")).toContainText("/erhverv – Bliv ringet op");

  // "Ring fredag kl. 10" — a few taps.
  const register = mp.locator("section", { has: mp.getByRole("heading", { name: "Registrér" }) });
  await register.getByText("Talt med kunden").click();
  await register.getByRole("textbox", { name: "Note" }).fill("Vil tale med sin kompagnon. Ring fredag kl. 10.");
  const friday = register.locator("label.chip", { hasText: /fre\./ }).first();
  await friday.click();
  await register.locator("label.chip", { hasText: "10.00" }).click();
  await shot(mp, "04-crm-registrer-mobil", false);
  await register.getByRole("button", { name: "Gem registrering" }).click();
  await expect(register.getByText(/Opfølgningen står i din arbejdsdag/)).toBeVisible();
  await expect(mp.locator("#h-next").locator("..")).toContainText(/kl\. 10\.00/);

  const [fu] = await q<{ dow: number; hhmm: string }>(
    `select extract(isodow from next_follow_up_at at time zone 'Europe/Copenhagen')::int as dow,
            to_char(next_follow_up_at at time zone 'Europe/Copenhagen', 'HH24:MI') as hhmm
     from leads where id = $1`,
    [lead.id],
  );
  expect(fu).toEqual({ dow: 5, hhmm: "10:00" }); // Friday 10:00, Danish time
  await shot(mp, "05-crm-lead-mobil");
  await mette.ctx.close();

  // On Friday at 09:00 the lead is among the day's calls; after 10:00 it is overdue.
  const [onFriday] = await q<{ today: boolean; overdue: boolean }>(
    `with f as (select next_follow_up_at as at from leads where id = $1)
     select (at >= date_trunc('day', at at time zone 'Europe/Copenhagen') at time zone 'Europe/Copenhagen'
             and at > (date_trunc('day', at at time zone 'Europe/Copenhagen') + interval '9 hours') at time zone 'Europe/Copenhagen') as today,
            (at < (date_trunc('day', at at time zone 'Europe/Copenhagen') + interval '10 hours 1 minute') at time zone 'Europe/Copenhagen') as overdue
     from f`,
    [lead.id],
  );
  expect(onFriday).toEqual({ today: true, overdue: true });

  // 3. Meeting, proposal, won — on the desktop.
  const desk = await staffContext(browser, STAFF.mette.email, { viewport: { width: 1440, height: 1000 } });
  const dp = desk.page;
  await dp.goto(`${CRM}/leads/${lead.id}`);
  await dp.getByText("Book et møde").click();
  const meeting = dp.locator("#moeder");
  await meeting.locator("label.chip", { hasText: "I dag" }).click();
  await meeting.locator("label.chip", { hasText: "09.00" }).click();
  await meeting.getByLabel("Mødeform").selectOption("physical");
  await meeting.getByLabel("Sted").fill("Bents Bageri, Hovedgaden 1");
  await meeting.getByRole("button", { name: "Book møde" }).click();
  await expect(meeting.getByText("Mødet er booket.")).toBeVisible();
  await dp.reload();
  await dp.locator("#moeder").getByRole("button", { name: "Afholdt" }).click();
  await expect(dp.locator("#moeder li").first()).toContainText("Afholdt · Bents Bageri");

  const reg = dp.locator("section", { has: dp.getByRole("heading", { name: "Registrér" }) });
  await reg.getByText("Tilbud sendt").click();
  await reg.getByRole("textbox", { name: "Note" }).fill("Tilbud på erhvervsansvar og bygning sendt.");
  await reg.getByRole("button", { name: "Gem registrering" }).click();
  await expect(reg.getByText("Gemt.")).toBeVisible();

  await dp.getByText("Vundet – kunden er blevet kunde").click();
  await dp.getByLabel("Faktisk årspræmie (kr.)").fill("18.500");
  await dp.getByLabel("Provision (kr.), hvis kendt").fill("2.775,50");
  await dp.getByRole("button", { name: "Registrér som vundet" }).click();
  // The page redraws as won: the header now carries the amounts.
  await expect(dp.getByText(/årspræmie 18\.500,00\s?kr\..*provision 2\.775,50\s?kr\./)).toBeVisible();
  await shot(dp, "06-crm-lead-vundet");

  const [won] = await q<{ status: string; p: string; c: string; types: string[] }>(
    `select status, won_premium_dkk::text as p, won_commission_dkk::text as c,
            (select array_agg(event_type order by id) from lead_events e where e.lead_id = l.id) as types
     from leads l where id = $1`,
    [lead.id],
  );
  expect(won).toMatchObject({ status: "won", p: "18500.00", c: "2775.50" });
  expect(won!.types).toEqual([
    "lead_created", "claimed", "call_reached", "follow_up_set", "meeting_booked", "meeting_held", "proposal_sent", "won",
  ]);
  await desk.ctx.close();

  // 4. The report counts it: Facebook campaign, erhverv, held meeting, won.
  const admin = await staffContext(browser, STAFF.admin.email, { viewport: { width: 1440, height: 1100 } });
  await admin.page.goto(`${CRM}/rapport?segment=erhverv&channel=meta&campaign=erhverv-nov&demo=1`);
  const funnel = admin.page.locator("section", { has: admin.page.getByRole("heading", { name: "Tragt" }) });
  const count = (label: string) => funnel.locator("tr", { hasText: label }).locator("td").nth(1);
  const [expected] = await q<{ leads: number; meetings: number; won: number }>(
    `select count(*)::int as leads, count(meeting_held_at)::int as meetings, count(*) filter (where status = 'won')::int as won
     from leads where lead_type = 'erhverv' and utm_campaign = 'erhverv-nov'
       and created_at >= date_trunc('month', now() at time zone 'Europe/Copenhagen') at time zone 'Europe/Copenhagen'`,
  );
  await expect(count("Leads")).toHaveText(String(expected!.leads));
  await expect(count("Møde afholdt")).toHaveText(String(expected!.meetings));
  await expect(count("Vundet")).toHaveText(String(expected!.won));
  expect(expected!.won).toBeGreaterThanOrEqual(1);
  await shot(admin.page, "07-crm-rapport");
  await admin.ctx.close();
});
