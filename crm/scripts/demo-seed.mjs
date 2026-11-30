#!/usr/bin/env node
/**
 * Fictitious demo data for the CRM's LOCAL test database.
 *
 * Every person here is made up and uses an example.com address, which the
 * database marks as demo (is_demo) and keeps out of reports by default.
 * Leads enter through submit_lead() as the anonymous website would; the
 * advisors' work is done through the same crm_* functions the app calls,
 * signed in as each advisor. Only timestamps are moved back afterwards, so
 * the screens show a realistic day.
 *
 *   CRM_LOCAL_DATABASE_URL=postgres://postgres@/crm_e2e?host=/tmp&port=5499 node scripts/demo-seed.mjs
 */
import pg from "pg";
import { randomUUID } from "node:crypto";

const url = process.env.CRM_LOCAL_DATABASE_URL;
if (!url || /supabase\.co/.test(url)) {
  console.error("Kun til en lokal testdatabase (CRM_LOCAL_DATABASE_URL).");
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: url });

export const STAFF = {
  admin: { id: "0d000000-0000-4000-8000-0000000000a1", email: "demo.admin@example.com", name: "Sofie Admin", role: "admin" },
  mette: { id: "0d000000-0000-4000-8000-0000000000b1", email: "demo.mette@example.com", name: "Mette Holm", role: "advisor" },
  jonas: { id: "0d000000-0000-4000-8000-0000000000b2", email: "demo.jonas@example.com", name: "Jonas Berg", role: "advisor" },
};

async function as(uid, sql, values = []) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("select set_config('request.jwt.claim.sub', $1, true)", [uid ?? ""]);
    await c.query(uid ? "set local role authenticated" : "set local role anon");
    const r = await c.query(sql, values);
    await c.query("commit");
    return r.rows[0]?.r;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}

const submit = (p) => as(null, "select submit_lead(p => $1::jsonb) as r", [JSON.stringify(p)]);
const register = (uid, lead, kind, extra = {}) =>
  as(
    uid,
    "select crm_register(p_lead => $1, p_kind => $2, p_note => $3, p_follow_up_at => $4, p_next_action => $5, p_clear_follow_up => false, p_details => $6::jsonb) as r",
    [lead, kind, extra.note ?? null, extra.at ?? null, extra.next ?? null, JSON.stringify(extra.details ?? {})],
  );

function dk(dayOffset, hh, mm = 0) {
  // Copenhagen wall-clock → ISO, via the database's own time zone handling.
  return { dayOffset, hh, mm };
}
async function dkIso({ dayOffset, hh, mm }) {
  const r = await pool.query(
    "select ((date_trunc('day', now() at time zone 'Europe/Copenhagen') + make_interval(days => $1, hours => $2, mins => $3)) at time zone 'Europe/Copenhagen') as t",
    [dayOffset, hh, mm],
  );
  return r.rows[0].t.toISOString();
}
/** Next weekday (1 = Monday … 5 = Friday) strictly after today, in Copenhagen. */
async function nextWeekday(target) {
  const r = await pool.query("select extract(isodow from now() at time zone 'Europe/Copenhagen')::int as d");
  const today = r.rows[0].d;
  let diff = (target - today + 7) % 7;
  if (diff === 0) diff = 7;
  return diff;
}

const consent = "Jeg accepterer, at ForsikringsXperten kontakter mig om min henvendelse.";
const lead = (over) => ({
  submission_id: randomUUID(),
  consent: true,
  consent_text: consent,
  score: 40,
  temperature: "medium",
  score_factors: [],
  scoring_version: 1,
  ...over,
});

async function main() {
  for (const s of Object.values(STAFF)) {
    await pool.query("insert into auth.users (id, email) values ($1, $2) on conflict (id) do nothing", [s.id, s.email]);
    await pool.query(
      `insert into admin_users (id, email, full_name, role, is_active, is_demo, invited_at)
       values ($1, $2, $3, $4, true, true, now() - interval '20 days') on conflict (id) do nothing`,
      [s.id, s.email, s.name, s.role],
    );
  }

  const L = {};
  L.henrik = await submit(lead({
    form_source: "ring_op_erhverv", lead_type: "erhverv", first_name: "Henrik", last_name: "Sørensen",
    phone: "20 11 22 33", email: "henrik@toemrer-demo.example.com", company_name: "Sørensen Tømrer ApS", cvr: "12345678",
    comment: "Vi har 6 ansatte og to varebiler. Synes præmien er steget meget.",
    attribution: { utm_source: "facebook", utm_medium: "paid_social", utm_campaign: "erhverv-nov", utm_content: "video-a", fbclid: "fb.demo.1", landing_page: "/erhverv" },
  }));
  L.camilla = await submit(lead({
    form_source: "beregner", lead_type: "privat", first_name: "Camilla", last_name: "Nielsen",
    phone: "31 22 44 55", email: "camilla.nielsen@example.com", selected_products: ["bil", "hus", "indbo"],
    current_provider: "Tryg", calculator_estimate: { low_dkk: 2900, high_dkk: 4600, per: "år" },
    form_answers: { calculator_products: ["Bil", "Hus", "Indbo"] },
    attribution: { utm_source: "facebook", utm_campaign: "privat-nov", fbclid: "fb.demo.2", landing_page: "/" },
  }));
  L.peter = await submit(lead({
    form_source: "forsikringstjek", lead_type: "privat", first_name: "Peter", last_name: "Mikkelsen",
    phone: "40 55 66 77", email: "peter.m@example.com", selected_products: ["bilforsikring", "indboforsikring"],
    primary_goal: "begge", preferred_contact_method: "ring",
    attribution: { utm_source: "google", utm_medium: "cpc", utm_campaign: "brand", gclid: "g.demo.1", landing_page: "/forsikringstjek" },
  }));
  L.lise = await submit(lead({
    form_source: "ring_op_privat", lead_type: "privat", first_name: "Lise", last_name: "Jensen",
    phone: "26 33 44 11", email: "lise.jensen@example.com", comment: "Ring helst efter kl. 16.",
  }));
  L.bager = await submit(lead({
    form_source: "ring_op_forside", lead_type: "erhverv", first_name: "Ali", last_name: "Hassan",
    phone: "52 10 20 30", email: "ali@bageri-demo.example.com", company_name: "Hassans Bageri",
    attribution: { utm_source: "facebook", utm_campaign: "erhverv-nov", fbclid: "fb.demo.3" },
  }));
  L.anna = await submit(lead({
    form_source: "ring_op_forside", lead_type: "privat", first_name: "Anna", last_name: "Lund",
    phone: "61 70 80 90", email: "anna.lund@example.com",
  }));
  L.karsten = await submit(lead({
    form_source: "forsikringstjek", lead_type: "erhverv", first_name: "Karsten", last_name: "Vinther",
    phone: "22 98 76 54", email: "karsten@vvs-demo.example.com", company_name: "Vinther VVS", industry: "byggeri",
    employees_range: "6-20", selected_products: ["erhvervsansvar", "arbejdsskade"], primary_goal: "pris",
    attribution: { utm_source: "facebook", utm_campaign: "erhverv-nov", fbclid: "fb.demo.4" },
  }));
  // Same phone as Lise — a family member. Kept separate, shown as related.
  L.lars = await submit(lead({
    form_source: "beregner", lead_type: "privat", first_name: "Lars", last_name: "Jensen",
    phone: "26334411", email: "lars.jensen@example.com", selected_products: ["bil"],
    calculator_estimate: { low_dkk: 900, high_dkk: 1600, per: "år" },
  }));
  const id = (k) => L[k].lead_id;

  const M = STAFF.mette.id;
  const J = STAFF.jonas.id;
  const claim = (uid, k) => as(uid, "select crm_claim_lead(p_lead => $1) as r", [id(k)]);

  // Mette's day
  await claim(M, "henrik");
  await register(M, id("henrik"), "call_reached", {
    note: "Vil have gennemgået ansvar og arbejdsskade. Sender policer på mail.",
    at: await dkIso(dk(0, 10, 0)), next: "Ring og gennemgå policerne",
  });
  await claim(M, "camilla");
  await register(M, id("camilla"), "call_no_answer", { at: await dkIso(dk(-1, 14, 0)), next: "Ring igen – prøv eftermiddag" });
  await claim(M, "peter");
  await register(M, id("peter"), "call_reached", { note: "Interesseret. Møde i morgen.", next: null });
  await as(M, "select crm_book_meeting(p_lead => $1, p_starts_at => $2, p_minutes => 45, p_type => 'video') as r", [id("peter"), await dkIso(dk(1, 13, 0))]);
  await claim(M, "lise");
  await register(M, id("lise"), "call_reached", { note: "Ring igen efter kl. 16, vil tale med Lars.", at: await dkIso(dk(0, 16, 30)), next: "Ring efter kl. 16" });

  // Jonas: one won, one lost, one waiting for Friday
  await claim(J, "karsten");
  await register(J, id("karsten"), "call_reached", { note: "Gennemgik policerne i telefonen." });
  const m = await as(J, "select crm_book_meeting(p_lead => $1, p_starts_at => $2, p_minutes => 60, p_type => 'physical', p_location => 'Hos kunden') as r", [id("karsten"), await dkIso(dk(-3, 9, 0))]);
  await as(J, "select crm_update_meeting(p_appointment => $1, p_status => 'completed') as r", [m.appointment_id]);
  await register(J, id("karsten"), "proposal_sent", { note: "Tilbud sendt på ansvar + arbejdsskade." });
  await register(J, id("karsten"), "won", { details: { premium_dkk: "24600", commission_dkk: "3690" } });
  await claim(J, "anna");
  await register(J, id("anna"), "call_no_answer");
  await register(J, id("anna"), "lost", { details: { reason: "ingen_kontakt" }, note: "Tre forsøg uden svar." });
  await claim(J, "lars");
  await register(J, id("lars"), "call_reached", { at: await dkIso(dk(await nextWeekday(5), 10, 0)), next: "Ring fredag kl. 10" });

  // Make the timeline realistic: leads came in over the last days.
  const back = { henrik: "3 hours", camilla: "2 days", peter: "1 day", lise: "5 hours", bager: "40 minutes", anna: "6 days", karsten: "9 days", lars: "4 days" };
  for (const [k, ago] of Object.entries(back)) {
    await pool.query(
      `update leads set created_at = now() - $2::interval,
         claimed_at = case when claimed_at is not null then now() - $2::interval + interval '25 minutes' end,
         first_attempt_at = case when first_attempt_at is not null then now() - $2::interval + interval '38 minutes' end
       where id = $1`,
      [id(k), ago],
    );
    await pool.query("update lead_events set created_at = (select created_at from leads where id = $1) where lead_id = $1 and event_type = 'lead_created'", [id(k)]);
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.lead_id]))));
}

main()
  .then(() => pool.end())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
