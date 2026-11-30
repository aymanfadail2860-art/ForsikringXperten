/**
 * The demo's fictitious starting point — the same people as the local
 * browser tests, plus a few more leads waiting in the shared queue. Every
 * e-mail is on example.com. Leads enter through submit_lead() as the
 * anonymous website would; the colleagues' earlier work is done through the
 * same crm_* functions the app calls, signed in as each of them.
 */

/** `who`: a staff id, null for the anonymous website, "owner" for setup. */
export type SeedExec = (who: string | null, sql: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;

export const DEMO_STAFF = {
  admin: { id: "0d000000-0000-4000-8000-0000000000a1", email: "demo.admin@example.com", name: "Sofie Admin", role: "admin" },
  mette: { id: "0d000000-0000-4000-8000-0000000000b1", email: "demo.mette@example.com", name: "Mette Holm", role: "advisor" },
  jonas: { id: "0d000000-0000-4000-8000-0000000000b2", email: "demo.jonas@example.com", name: "Jonas Berg", role: "advisor" },
} as const;

export const DEMO_STAFF_IDS: ReadonlySet<string> = new Set(Object.values(DEMO_STAFF).map((s) => s.id));

const CONSENT = "Jeg accepterer, at ForsikringsXperten kontakter mig om min henvendelse.";

export async function seedDemo(exec: SeedExec): Promise<void> {
  let n = 0;
  const lead = (p: Record<string, unknown>) => ({
    submission_id: `de0de0de-0000-4000-8000-${String(++n).padStart(12, "0")}`,
    consent: true,
    consent_text: CONSENT,
    score: 40,
    temperature: "medium",
    score_factors: [],
    scoring_version: 1,
    ...p,
  });
  const submit = async (p: Record<string, unknown>) =>
    ((await exec(null, "select submit_lead(p => $1::jsonb) as r", [JSON.stringify(lead(p))]))[0]!.r as { lead_id: string })
      .lead_id;
  const claim = (uid: string, id: string) => exec(uid, "select crm_claim_lead(p_lead => $1) as r", [id]);
  const register = (
    uid: string,
    id: string,
    kind: string,
    x: { note?: string; at?: string; next?: string; details?: object } = {},
  ) =>
    exec(
      uid,
      `select crm_register(p_lead => $1, p_kind => $2, p_note => $3, p_follow_up_at => $4::timestamptz,
                           p_next_action => $5, p_clear_follow_up => false, p_details => $6::jsonb) as r`,
      [id, kind, x.note ?? null, x.at ?? null, x.next ?? null, JSON.stringify(x.details ?? {})],
    );
  /** A Copenhagen wall-clock time, `days` from today. */
  const dk = async (days: number, hh: number, mm = 0) =>
    String(
      (
        await exec(
          "owner",
          `select (((date_trunc('day', now() at time zone 'Europe/Copenhagen')
                    + make_interval(days => $1::int, hours => $2::int, mins => $3::int))
                   at time zone 'Europe/Copenhagen'))::text as t`,
          [days, hh, mm],
        )
      )[0]!.t,
    );
  const nextFriday = async () => {
    const d = Number((await exec("owner", "select extract(isodow from now() at time zone 'Europe/Copenhagen')::int as d"))[0]!.d);
    const diff = (5 - d + 7) % 7 || 7;
    return dk(diff, 10);
  };

  for (const s of Object.values(DEMO_STAFF)) {
    await exec("owner", "insert into auth.users (id, email) values ($1, $2)", [s.id, s.email]);
    await exec(
      "owner",
      `insert into admin_users (id, email, full_name, role, is_active, is_demo, invited_at)
       values ($1, $2, $3, $4::admin_role, true, true, now() - interval '20 days')`,
      [s.id, s.email, s.name, s.role],
    );
  }

  const M = DEMO_STAFF.mette.id;
  const J = DEMO_STAFF.jonas.id;
  const L: Record<string, string> = {};

  // Waiting in the shared queue
  L.ali = await submit({
    form_source: "ring_op_forside", lead_type: "erhverv", first_name: "Ali", last_name: "Hassan",
    phone: "52102030", email: "ali.hassan@example.com", company_name: "Hassans Bageri",
    comment: "Vi har fået ny ovn og to nye ansatte. Er vi dækket?",
    attribution: { utm_source: "facebook", utm_campaign: "erhverv-nov", fbclid: "fb.demo.3", landing_page: "/" },
  });
  L.hanne = await submit({
    form_source: "beregner", lead_type: "privat", first_name: "Hanne", last_name: "Kristensen",
    phone: "28447766", email: "hanne.kristensen@example.com", selected_products: ["bil", "hus", "ulykke"],
    current_provider: "Alm. Brand", calculator_estimate: { low_dkk: 3100, high_dkk: 5200, per: "år" },
    form_answers: { calculator_products: ["Bil", "Hus", "Ulykke"] },
    attribution: { utm_source: "facebook", utm_campaign: "privat-nov", fbclid: "fb.demo.5", landing_page: "/" },
  });
  L.morten = await submit({
    form_source: "forsikringstjek", lead_type: "erhverv", first_name: "Morten", last_name: "Lund",
    phone: "40112233", email: "morten.lund@example.com", company_name: "Lund Maler ApS", industry: "andet",
    employees_range: "1-5", selected_products: ["erhvervsansvar", "arbejdsskade"], primary_goal: "pris",
    preferred_contact_method: "ring",
    attribution: { utm_source: "google", utm_medium: "cpc", utm_campaign: "erhverv-brand", gclid: "g.demo.2" },
  });
  L.sara = await submit({
    form_source: "ring_op_privat", lead_type: "privat", first_name: "Sara", last_name: "Ahmadi",
    phone: "31559911", email: "sara.ahmadi@example.com", comment: "Ring gerne i frokostpausen.",
  });

  // Mette's ongoing customers
  L.henrik = await submit({
    form_source: "ring_op_erhverv", lead_type: "erhverv", first_name: "Henrik", last_name: "Sørensen",
    phone: "20112233", email: "henrik.soerensen@example.com", company_name: "Sørensen Tømrer ApS", cvr: "12345678",
    comment: "Vi har 6 ansatte og to varebiler. Synes præmien er steget meget.",
    attribution: { utm_source: "facebook", utm_medium: "paid_social", utm_campaign: "erhverv-nov", fbclid: "fb.demo.1", landing_page: "/erhverv" },
  });
  L.camilla = await submit({
    form_source: "beregner", lead_type: "privat", first_name: "Camilla", last_name: "Nielsen",
    phone: "31224455", email: "camilla.nielsen@example.com", selected_products: ["bil", "hus", "indbo"],
    current_provider: "Tryg", calculator_estimate: { low_dkk: 2900, high_dkk: 4600, per: "år" },
    form_answers: { calculator_products: ["Bil", "Hus", "Indbo"] },
    attribution: { utm_source: "facebook", utm_campaign: "privat-nov", fbclid: "fb.demo.2", landing_page: "/" },
  });
  L.peter = await submit({
    form_source: "forsikringstjek", lead_type: "privat", first_name: "Peter", last_name: "Mikkelsen",
    phone: "40556677", email: "peter.m@example.com", selected_products: ["bilforsikring", "indboforsikring"],
    primary_goal: "begge", preferred_contact_method: "ring",
    attribution: { utm_source: "google", utm_medium: "cpc", utm_campaign: "brand", gclid: "g.demo.1" },
  });
  L.lise = await submit({
    form_source: "ring_op_privat", lead_type: "privat", first_name: "Lise", last_name: "Jensen",
    phone: "26334411", email: "lise.jensen@example.com", comment: "Ring helst efter kl. 16.",
  });
  // Jonas's customers
  L.karsten = await submit({
    form_source: "forsikringstjek", lead_type: "erhverv", first_name: "Karsten", last_name: "Vinther",
    phone: "22987654", email: "karsten.vinther@example.com", company_name: "Vinther VVS", industry: "andet",
    employees_range: "6-20", selected_products: ["erhvervsansvar", "arbejdsskade"], primary_goal: "pris",
    attribution: { utm_source: "facebook", utm_campaign: "erhverv-nov", fbclid: "fb.demo.4" },
  });
  L.lars = await submit({
    form_source: "beregner", lead_type: "privat", first_name: "Lars", last_name: "Jensen",
    phone: "26334411", email: "lars.jensen@example.com", selected_products: ["bil"],
    calculator_estimate: { low_dkk: 900, high_dkk: 1600, per: "år" },
  });

  await claim(M, L.henrik!);
  await register(M, L.henrik!, "call_reached", {
    note: "Vil have gennemgået ansvar og arbejdsskade. Sender policer på mail.",
    at: await dk(0, 15, 0), next: "Ring og gennemgå policerne",
  });
  await claim(M, L.camilla!);
  await register(M, L.camilla!, "call_no_answer", { at: await dk(-1, 14, 0), next: "Ring igen – prøv eftermiddag" });
  await claim(M, L.peter!);
  await register(M, L.peter!, "call_reached", { note: "Interesseret. Møde i morgen." });
  await exec(M, "select crm_book_meeting(p_lead => $1, p_starts_at => $2::timestamptz, p_minutes => 45, p_type => 'video') as r", [L.peter, await dk(1, 13, 0)]);
  await claim(M, L.lise!);
  await register(M, L.lise!, "call_reached", { note: "Vil tale med Lars først.", at: await dk(0, 16, 30), next: "Ring efter kl. 16" });

  await claim(J, L.karsten!);
  await register(J, L.karsten!, "call_reached", { note: "Gennemgik policerne i telefonen." });
  const m = (await exec(J, "select crm_book_meeting(p_lead => $1, p_starts_at => $2::timestamptz, p_minutes => 60, p_type => 'physical', p_location => 'Hos kunden') as r", [L.karsten, await dk(-3, 9, 0)]))[0]!.r as { appointment_id: string };
  await exec(J, "select crm_update_meeting(p_appointment => $1, p_status => 'completed') as r", [m.appointment_id]);
  await register(J, L.karsten!, "proposal_sent", { note: "Tilbud på ansvar og arbejdsskade sendt." });
  await register(J, L.karsten!, "won", { details: { premium_dkk: "24600", commission_dkk: "3690" } });
  await claim(J, L.lars!);
  await register(J, L.lars!, "call_reached", { at: await nextFriday(), next: "Ring fredag kl. 10" });

  // A realistic timeline: the leads came in over the last days.
  const ago: Record<string, string> = {
    ali: "40 minutes", hanne: "15 minutes", morten: "2 hours", sara: "1 day",
    henrik: "3 hours", camilla: "2 days", peter: "1 day", lise: "5 hours", karsten: "9 days", lars: "4 days",
  };
  for (const [k, a] of Object.entries(ago)) {
    await exec(
      "owner",
      `update leads set created_at = now() - $2::interval,
         claimed_at = case when claimed_at is not null then now() - $2::interval + interval '25 minutes' end,
         first_attempt_at = case when first_attempt_at is not null then now() - $2::interval + interval '38 minutes' end
       where id = $1`,
      [L[k], a],
    );
    await exec(
      "owner",
      `update lead_events set created_at = (select created_at from leads where id = $1)
       where lead_id = $1 and event_type = 'lead_created'`,
      [L[k]],
    );
  }
}
