"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { DbError, localAdminQuery, rpc, signLocalSession } from "@/lib/db";
import { dataMode } from "@/lib/env";
import { getAuthAdmin } from "@/lib/supabase";
import { dkToUtc, parseDkk } from "@/lib/time";
import { LOST_REASONS } from "@/lib/labels";

/**
 * Everything a staff member can change. A server action is a public HTTP
 * endpoint, so each one checks the caller's role first — and the database
 * function it calls checks it again (not your lead, admin only, …).
 */

export type ActionResult = { ok: boolean; error?: string; message?: string; link?: string };

const uuid = z.string().uuid();

const DB_MESSAGES: Record<string, string> = {
  not_your_lead: "Leadet er ikke dit. Bed en administrator om at tildele det til dig.",
  not_staff: "Din konto har ikke adgang længere.",
  admin_only: "Kun en administrator kan gøre det.",
  lead_not_found: "Leadet findes ikke.",
  lost_reason_required: "Vælg en årsag til, at leadet er tabt.",
  invalid_amount: "Beløbet ser forkert ud.",
  note_required: "Skriv en note.",
  note_too_long: "Noten er for lang (højst 4000 tegn).",
  follow_up_required: "Vælg dag og tidspunkt for opfølgningen.",
  invalid_status: "Ugyldig status.",
  invalid_meeting: "Tjek mødets tidspunkt og varighed.",
  cannot_lock_out_self: "Du kan ikke fjerne din egen administratoradgang.",
  invalid_advisor: "Medarbejderen er ikke aktiv.",
  demo_full: "Demoens hukommelse er fuld. Tryk “Nulstil demo” øverst for at starte forfra.",
};

function fail(e: unknown): ActionResult {
  if (e instanceof DbError) {
    const key = Object.keys(DB_MESSAGES).find((k) => e.message.includes(k));
    if (key) return { ok: false, error: DB_MESSAGES[key] };
    if (e.forbidden) return { ok: false, error: "Det har du ikke adgang til." };
  }
  console.error("crm_action_failed", e instanceof Error ? e.message : e);
  return { ok: false, error: "Det lykkedes ikke at gemme. Prøv igen." };
}

function refresh(leadId?: string) {
  if (leadId) revalidatePath(`/leads/${leadId}`);
  revalidatePath("/");
  revalidatePath("/leads");
  revalidatePath("/koe");
}

/** Follow-up from the form: a day button or a date field, plus a time. */
function readFollowUp(formData: FormData): { at: Date | null; error?: string } {
  const day = String(formData.get("followDay") ?? "") || String(formData.get("followDate") ?? "");
  const time = String(formData.get("followTime") ?? "") || String(formData.get("followTimeCustom") ?? "");
  if (!day && !time) return { at: null };
  if (!day || !time) return { at: null, error: "Vælg både dag og tidspunkt for opfølgningen." };
  const at = dkToUtc(day, time);
  if (!at) return { at: null, error: "Tidspunktet findes ikke. Vælg et andet." };
  return { at };
}

// ---------------------------------------------------------------------------
// Ownership
// ---------------------------------------------------------------------------

export async function claimLead(leadId: string): Promise<ActionResult> {
  await requireStaff();
  if (!uuid.safeParse(leadId).success) return { ok: false, error: "Ugyldigt lead." };
  try {
    const r = await rpc<{ ok: boolean; reason?: string; owner_name?: string }>("crm_claim_lead", { p_lead: leadId });
    // Only refresh on success: when a colleague was faster, the page keeps the
    // row so the advisor can read who took it.
    if (r.ok) refresh(leadId);
    if (r.ok) return { ok: true, message: r.reason === "already_yours" ? "Leadet er allerede dit." : "Leadet er nu dit." };
    if (r.reason === "taken") {
      return { ok: false, error: `${r.owner_name ?? "En kollega"} har allerede taget leadet.` };
    }
    return { ok: false, error: "Leadet findes ikke længere." };
  } catch (e) {
    return fail(e);
  }
}

export async function assignLead(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  const advisor = String(formData.get("advisor") ?? "");
  if (!uuid.safeParse(leadId).success) return { ok: false, error: "Ugyldigt lead." };
  if (advisor && !uuid.safeParse(advisor).success) return { ok: false, error: "Vælg en medarbejder." };
  try {
    await rpc("crm_assign_lead", { p_lead: leadId, p_advisor: advisor || null });
    refresh(leadId);
    return { ok: true, message: advisor ? "Leadet er tildelt." : "Leadet er lagt tilbage i den fælles kø." };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// After a conversation: what happened, a note, the next follow-up
// ---------------------------------------------------------------------------

const KINDS = ["note", "call_no_answer", "call_reached", "follow_up", "proposal_sent"] as const;

export async function registerActivity(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const leadId = String(formData.get("leadId") ?? "");
  const kind = String(formData.get("kind") ?? "");
  if (!uuid.safeParse(leadId).success) return { ok: false, error: "Ugyldigt lead." };
  if (!(KINDS as readonly string[]).includes(kind)) return { ok: false, error: "Vælg hvad der skete." };

  const note = String(formData.get("note") ?? "").trim();
  const nextAction = String(formData.get("nextAction") ?? "").trim();
  const follow = readFollowUp(formData);
  if (follow.error) return { ok: false, error: follow.error };
  const clear = formData.get("clearFollowUp") === "on";

  if (kind === "note" && !note) return { ok: false, error: "Skriv en note." };
  if (kind === "follow_up" && !follow.at && !clear) return { ok: false, error: "Vælg dag og tidspunkt." };

  try {
    await rpc("crm_register", {
      p_lead: leadId,
      p_kind: kind,
      p_note: note || null,
      p_follow_up_at: follow.at ? follow.at.toISOString() : null,
      p_next_action: nextAction || null,
      p_clear_follow_up: clear,
      p_details: {},
    });
    refresh(leadId);
    return { ok: true, message: follow.at ? "Gemt. Opfølgningen står i din arbejdsdag." : "Gemt." };
  } catch (e) {
    return fail(e);
  }
}

export async function closeWon(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const leadId = String(formData.get("leadId") ?? "");
  if (!uuid.safeParse(leadId).success) return { ok: false, error: "Ugyldigt lead." };
  const premium = parseDkk(String(formData.get("premium") ?? ""));
  const commission = parseDkk(String(formData.get("commission") ?? ""));
  if (premium === "invalid") return { ok: false, error: "Årspræmien skal være et beløb i kroner, fx 18.500." };
  if (commission === "invalid") return { ok: false, error: "Provisionen skal være et beløb i kroner, fx 2.775." };
  try {
    await rpc("crm_register", {
      p_lead: leadId,
      p_kind: "won",
      p_note: String(formData.get("note") ?? "").trim() || null,
      p_follow_up_at: null,
      p_next_action: null,
      p_clear_follow_up: false,
      p_details: { premium_dkk: premium === null ? "" : String(premium), commission_dkk: commission === null ? "" : String(commission) },
    });
    refresh(leadId);
    return { ok: true, message: "Registreret som vundet." };
  } catch (e) {
    return fail(e);
  }
}

export async function closeLost(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const leadId = String(formData.get("leadId") ?? "");
  const reason = String(formData.get("reason") ?? "");
  if (!uuid.safeParse(leadId).success) return { ok: false, error: "Ugyldigt lead." };
  if (!LOST_REASONS.some((r) => r.value === reason)) return { ok: false, error: "Vælg en årsag." };
  try {
    await rpc("crm_register", {
      p_lead: leadId,
      p_kind: "lost",
      p_note: String(formData.get("note") ?? "").trim() || null,
      p_follow_up_at: null,
      p_next_action: null,
      p_clear_follow_up: false,
      p_details: { reason },
    });
    refresh(leadId);
    return { ok: true, message: "Registreret som tabt." };
  } catch (e) {
    return fail(e);
  }
}

const OPEN_STATUSES = ["new", "attempted_contact", "contacted", "meeting_booked", "meeting_held", "proposal"];

export async function setStatus(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const leadId = String(formData.get("leadId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!uuid.safeParse(leadId).success || !OPEN_STATUSES.includes(status)) {
    return { ok: false, error: "Vælg en status." };
  }
  try {
    await rpc("crm_register", {
      p_lead: leadId,
      p_kind: "status",
      p_note: String(formData.get("note") ?? "").trim() || null,
      p_follow_up_at: null,
      p_next_action: null,
      p_clear_follow_up: false,
      p_details: { status },
    });
    refresh(leadId);
    return { ok: true, message: "Status er ændret." };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------------------

export async function bookMeeting(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const leadId = String(formData.get("leadId") ?? "");
  if (!uuid.safeParse(leadId).success) return { ok: false, error: "Ugyldigt lead." };
  const day = String(formData.get("meetingDay") ?? "") || String(formData.get("meetingDate") ?? "");
  const time = String(formData.get("meetingTime") ?? "");
  const startsAt = dkToUtc(day, time);
  if (!startsAt) return { ok: false, error: "Vælg dato og klokkeslæt for mødet." };
  const minutes = Number(formData.get("minutes") ?? 45);
  const type = String(formData.get("type") ?? "phone");
  if (!["phone", "video", "physical"].includes(type)) return { ok: false, error: "Vælg mødeform." };
  try {
    await rpc("crm_book_meeting", {
      p_lead: leadId,
      p_starts_at: startsAt.toISOString(),
      p_minutes: minutes,
      p_type: type,
      p_location: String(formData.get("location") ?? "").trim() || null,
      p_note: String(formData.get("note") ?? "").trim() || null,
    });
    refresh(leadId);
    return { ok: true, message: "Mødet er booket." };
  } catch (e) {
    return fail(e);
  }
}

export async function updateMeeting(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const id = String(formData.get("appointmentId") ?? "");
  const leadId = String(formData.get("leadId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!uuid.safeParse(id).success || !["completed", "no_show", "cancelled"].includes(status)) {
    return { ok: false, error: "Vælg hvordan mødet gik." };
  }
  try {
    await rpc("crm_update_meeting", {
      p_appointment: id,
      p_status: status,
      p_note: String(formData.get("note") ?? "").trim() || null,
    });
    refresh(uuid.safeParse(leadId).success ? leadId : undefined);
    return { ok: true, message: "Mødet er opdateret." };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Team (administrators)
// ---------------------------------------------------------------------------

async function origin(): Promise<string> {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Skriv en gyldig e-mail"),
  fullName: z.string().trim().min(2, "Skriv navnet").max(120),
  role: z.enum(["advisor", "admin"]),
});

/**
 * Invites a colleague. Creates the account (Supabase Auth admin API, server
 * side) and a one-time link the administrator passes on; the CRM role is
 * granted by the database (crm_add_staff), which checks the caller is admin.
 */
export async function inviteStaff(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
    fullName: formData.get("fullName"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Udfyld felterne." };
  const { email, fullName, role } = parsed.data;
  if (dataMode() === "demo") {
    return { ok: false, error: "Invitationer er slået fra i demotilstand. Her findes kun fiktive kolleger." };
  }

  try {
    if (dataMode() === "localpg") {
      const existing = await localAdminQuery<{ id: string }>("select id from auth.users where lower(email) = $1", [email]);
      const id =
        existing[0]?.id ??
        (await localAdminQuery<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email]))[0]?.id;
      if (!id) return { ok: false, error: "Kontoen kunne ikke oprettes." };
      await rpc("crm_add_staff", { p_user: id, p_email: email, p_full_name: fullName, p_role: role });
      revalidatePath("/team");
      return { ok: true, message: `${fullName} er inviteret.`, link: `${await origin()}/auth/confirm?local=${signLocalSession(id)}` };
    }

    const admin = getAuthAdmin();
    if (!admin) {
      return { ok: false, error: "Invitationer kræver SUPABASE_SERVICE_ROLE_KEY i CRM-projektets miljøvariabler på Vercel." };
    }
    let link = await admin.generateLink({ type: "invite", email, options: { data: { full_name: fullName } } });
    let type: "invite" | "recovery" = "invite";
    if (link.error) {
      // The account exists already (e.g. a former colleague): send a
      // password link instead, and (re)grant the role below.
      link = await admin.generateLink({ type: "recovery", email });
      type = "recovery";
    }
    if (link.error || !link.data.user) return { ok: false, error: "Kontoen kunne ikke oprettes. Tjek e-mailen." };

    await rpc("crm_add_staff", { p_user: link.data.user.id, p_email: email, p_full_name: fullName, p_role: role });
    revalidatePath("/team");
    return {
      ok: true,
      message: `${fullName} er inviteret som ${role === "admin" ? "administrator" : "rådgiver"}. Send linket til personen.`,
      link: `${await origin()}/auth/confirm?token_hash=${encodeURIComponent(link.data.properties.hashed_token)}&type=${type}`,
    };
  } catch (e) {
    return fail(e);
  }
}

/** New password link for a colleague (no e-mail service needed). */
export async function passwordLink(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (dataMode() === "demo") return { ok: false, error: "Ikke tilgængeligt i demotilstand." };
  if (dataMode() === "localpg") return { ok: true, message: "Lokal testtilstand: ingen adgangskoder." };
  const admin = getAuthAdmin();
  if (!admin) return { ok: false, error: "Kræver SUPABASE_SERVICE_ROLE_KEY i CRM-projektets miljøvariabler." };
  const link = await admin.generateLink({ type: "recovery", email });
  if (link.error) return { ok: false, error: "Linket kunne ikke laves." };
  return {
    ok: true,
    message: "Send linket til personen. Det virker én gang.",
    link: `${await origin()}/auth/confirm?token_hash=${encodeURIComponent(link.data.properties.hashed_token)}&type=recovery`,
  };
}

export async function updateStaff(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = String(formData.get("userId") ?? "");
  if (!uuid.safeParse(id).success) return { ok: false, error: "Ugyldig medarbejder." };
  const role = formData.get("role");
  const active = formData.get("active");
  try {
    await rpc("crm_update_staff", {
      p_user: id,
      p_role: role === "admin" || role === "advisor" ? role : null,
      p_active: active === "true" ? true : active === "false" ? false : null,
      p_full_name: null,
    });
    revalidatePath("/team");
    return {
      ok: true,
      message: active === "false" ? "Adgangen er lukket. Det gælder også, hvis personen er logget ind lige nu." : "Gemt.",
    };
  } catch (e) {
    return fail(e);
  }
}
