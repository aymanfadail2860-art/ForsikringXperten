import "server-only";
import { getIntakeClient } from "@/lib/supabase/public";
import type { LeadInput, AttributionInput, CallbackLeadInput } from "@/lib/validation/lead";
import { splitName } from "@/lib/validation/lead";
import { scoreLead, scoreCallbackLead } from "@/lib/scoring/leadScore";
import { leadFormCopy } from "@/content/pageCopy";
import { kr, productLabel, scenario as priceScenario, yearly } from "@/content/pristjek";
import { logger } from "@/lib/observability/logger";
import { LEAD_CONSENT_SHORT } from "@/components/funnel/consentText";

/**
 * Lead intake: the website's only connection to the CRM database.
 *
 * The site holds no key that can read or change leads. It calls one database
 * function, `submit_lead` (supabase/migrations/0005_crm.sql), with the public
 * key. That function reads only the customer-facing fields built below —
 * status, owner, notes and every other internal field are not part of the
 * payload and would be ignored if they were — and stores consent, company,
 * lead, creation event and notification intents in one transaction.
 *
 * The same `submission_id` always returns the same lead, so a double tap or a
 * retry after a lost response never creates a second one.
 */

export type CreateLeadResult = {
  leadId: string;
  /** True when this submission id was already stored — nothing new was created. */
  duplicate?: boolean;
};

/** Raised when the database refuses because the same person sent too often. */
export class IntakeRateLimitedError extends Error {
  constructor() {
    super("rate_limited");
  }
}

/** The payload `submit_lead` accepts. Nothing outside this shape is sent. */
export type IntakePayload = {
  submission_id: string;
  form_source: string;
  lead_type: "privat" | "erhverv";
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  consent: true;
  consent_text: string;
  company_name?: string | null;
  cvr?: string | null;
  industry?: string | null;
  employees_range?: string | null;
  current_provider?: string | null;
  selected_products?: string[];
  primary_goal?: string | null;
  preferred_contact_method?: string | null;
  comment?: string | null;
  form_answers?: Record<string, unknown>;
  calculator_estimate?: Record<string, unknown> | null;
  score: number;
  temperature: string;
  score_factors: unknown[];
  scoring_version: number;
  session_id?: string | null;
  attribution?: Partial<AttributionInput>;
  ip_prefix?: string | null;
  user_agent?: string | null;
};

type RequestMeta = { ipPrefix: string | null; userAgent: string | null };

/** The forsikringstjek (the multi-step question flow). */
export function buildFunnelPayload(lead: LeadInput, meta: RequestMeta): IntakePayload {
  const scoring = scoreLead(lead);
  const business = lead.leadType === "erhverv" ? lead : null;
  return {
    // The funnel's submission id is optional in older clients; a fresh one
    // still makes the row unique.
    submission_id: lead.submissionId ?? crypto.randomUUID(),
    form_source: "forsikringstjek",
    lead_type: lead.leadType,
    first_name: lead.firstName,
    last_name: lead.lastName,
    phone: lead.phone,
    email: lead.email,
    consent: true,
    // The exact wording shown next to the checkbox, stored as proof.
    consent_text: LEAD_CONSENT_SHORT,
    company_name: business?.companyName ?? null,
    cvr: business?.cvr ?? null,
    industry: business?.industry ?? null,
    employees_range: business?.employeesRange ?? null,
    current_provider: lead.currentProvider ?? null,
    selected_products: lead.selectedProducts,
    primary_goal: lead.primaryGoal,
    preferred_contact_method: lead.preferredContact,
    comment: lead.comment ?? null,
    form_answers: {},
    calculator_estimate: null,
    score: scoring.score,
    temperature: scoring.temperature,
    score_factors: scoring.factors,
    scoring_version: scoring.version,
    session_id: lead.sessionId ?? null,
    attribution: lead.attribution ?? {},
    ip_prefix: meta.ipPrefix,
    user_agent: meta.userAgent?.slice(0, 300) ?? null,
  };
}

/**
 * The short "Bliv ringet op" forms (front page, /privat, /erhverv, the savings
 * calculator). The calculator's answers and the estimate it showed are stored
 * as structured data, so the CRM can label the estimate as an estimate.
 */
export function buildCallbackPayload(lead: CallbackLeadInput, meta: RequestMeta): IntakePayload {
  const scoring = scoreCallbackLead(lead);
  const { firstName, lastName } = splitName(lead.name);

  // Pristjek: the customer's own amounts and the scenario they looked at.
  // No savings estimate is computed or stored — there is no documented
  // basis for one (see src/content/pristjek.ts).
  const answers: Record<string, unknown> = {};
  if (lead.calculator) {
    const segment = lead.leadType;
    const calc = lead.calculator;
    answers.calculator_products = calc.products.map((id) => productLabel(segment, id));
    if (calc.prices?.length) {
      answers.calculator_prices = calc.prices.map(
        (p) =>
          `${productLabel(segment, p.product)}: ${kr(p.amount)} ${p.period === "md" ? `pr. md. (${kr(yearly(p.amount, "md"))} pr. år)` : "pr. år"}`,
      );
      const total = calc.prices.reduce((a, p) => a + yearly(p.amount, p.period), 0);
      answers.calculator_total_yearly_dkk = total;
      if (calc.scenarioPct) {
        answers.calculator_scenario = `${calc.scenarioPct} % lavere = ${kr(priceScenario(total, calc.scenarioPct).lowerYearly)} mindre om året (regneeksempel kunden så)`;
      }
    }
    answers.calculator_unknown_price = Boolean(calc.unknownPrice) || !calc.prices?.length;
    if (segment === "erhverv" && calc.revenueMio != null) {
      answers.revenue_mio_dkk = calc.revenueMio;
      answers.employees = calc.employees ?? null;
    }
  }
  const calculatorEstimate = null;

  return {
    submission_id: lead.submissionId,
    form_source: lead.formSource,
    lead_type: lead.leadType,
    first_name: firstName,
    last_name: lastName,
    phone: lead.phone,
    email: lead.email,
    consent: true,
    // The consent text shown next to this form's checkbox.
    consent_text: leadFormCopy.consent,
    company_name: lead.leadType === "erhverv" ? (lead.company ?? null) : null,
    current_provider: lead.calculator?.provider ?? null,
    selected_products: lead.calculator?.products ?? [],
    preferred_contact_method: "ring",
    comment: lead.message ?? null,
    form_answers: answers,
    calculator_estimate: calculatorEstimate,
    score: scoring.score,
    temperature: scoring.temperature,
    score_factors: scoring.factors,
    scoring_version: scoring.version,
    attribution: lead.attribution ?? {},
    ip_prefix: meta.ipPrefix,
    user_agent: meta.userAgent?.slice(0, 300) ?? null,
  };
}

async function submit(payload: IntakePayload): Promise<CreateLeadResult> {
  const supabase = getIntakeClient();
  const { data, error } = await supabase.rpc("submit_lead", { p: payload });

  if (error) {
    if (error.message?.includes("rate_limited")) throw new IntakeRateLimitedError();
    logger.error("lead_insert_failed", {
      message: error.message,
      code: error.code,
      form_source: payload.form_source,
    });
    throw new Error("Kunne ikke gemme henvendelsen");
  }

  const result = data as { lead_id?: string; duplicate?: boolean } | null;
  if (!result?.lead_id) {
    logger.error("lead_insert_failed", { message: "no_lead_id", form_source: payload.form_source });
    throw new Error("Kunne ikke gemme henvendelsen");
  }

  logger.info(result.duplicate ? "lead_duplicate_submission" : "lead_created", {
    lead_id: result.lead_id,
    lead_type: payload.lead_type,
    form_source: payload.form_source,
    utm_source: payload.attribution?.utm_source,
    utm_campaign: payload.attribution?.utm_campaign,
  });
  return { leadId: result.lead_id, duplicate: Boolean(result.duplicate) };
}

export async function createLead({
  lead,
  ipPrefix,
  userAgent,
}: {
  lead: LeadInput;
  ipPrefix: string | null;
  userAgent: string | null;
}): Promise<CreateLeadResult> {
  return submit(buildFunnelPayload(lead, { ipPrefix, userAgent }));
}

export async function createCallbackLead({
  lead,
  ipPrefix,
  userAgent,
}: {
  lead: CallbackLeadInput;
  ipPrefix: string | null;
  userAgent: string | null;
}): Promise<CreateLeadResult> {
  return submit(buildCallbackPayload(lead, { ipPrefix, userAgent }));
}

/** Anonymous funnel progression. Never contains personal data. */
export async function recordFunnelEvent(input: {
  sessionId: string;
  eventType: string;
  stepId?: string;
  stepIndex?: number;
  leadType?: string;
  landingPage?: string;
}): Promise<void> {
  const supabase = getIntakeClient();
  const { error } = await supabase.rpc("record_funnel_event", {
    p: {
      session_id: input.sessionId,
      event_type: input.eventType,
      step_id: input.stepId ?? null,
      step_index: input.stepIndex ?? null,
      lead_type: input.leadType ?? null,
      landing_page: input.landingPage ?? null,
    },
  });
  if (error) logger.warn("funnel_event_failed", { message: error.message });
}
