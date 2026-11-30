import { NextResponse, after } from "next/server";
import { leadSchema, callbackLeadSchema, fieldErrors } from "@/lib/validation/lead";
import {
  createLead,
  createCallbackLead,
  IntakeRateLimitedError,
} from "@/services/crm/leadRepository";
import { isIntakeConfigured } from "@/lib/supabase/public";
import { sendMetaLead } from "@/services/meta/capi";
import { rateLimit, getClientIp, truncateIp } from "@/lib/security/rateLimit";
import { logger, describeError } from "@/lib/observability/logger";
import { siteConfig, publicValue } from "@/config/site";

/**
 * Public lead intake.
 *
 * Takes two shapes: the forsikringstjek (`leadSchema`) and the short
 * "Bliv ringet op" form used on the front page, /privat, /erhverv and in the
 * savings calculator (`{ form: "callback" }`, `callbackLeadSchema`). Both are
 * stored the same way; `form_source` records which form was used.
 *
 * The browser shows its thank-you only on `{ ok: true }`, which is sent only
 * after the lead row exists. A repeated `submissionId` returns the lead that
 * already exists, so a double tap or a retry cannot create two.
 *
 * This is the only way lead data enters the database. Validation, the bot trap
 * and rate limiting happen here; the database function `submit_lead` checks
 * the fields again and accepts only customer-facing ones. The site has no key
 * that can read leads — the CRM is a separate app with its own login.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);

  const limit = rateLimit({ key: `lead:${ip}`, ...RATE_LIMIT });
  if (!limit.allowed) {
    logger.warn("lead_rate_limited", { retry_after: limit.retryAfter });
    return NextResponse.json(
      { ok: false, error: "For mange forsøg. Prøv igen om lidt." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ugyldig forespørgsel" },
      { status: 400 },
    );
  }

  const isCallback =
    typeof body === "object" && body !== null && (body as { form?: unknown }).form === "callback";
  const parsed = isCallback ? callbackLeadSchema.safeParse(body) : leadSchema.safeParse(body);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    logger.warn("lead_validation_failed", { fields: Object.keys(errors), callback: isCallback });
    return NextResponse.json(
      { ok: false, error: "Nogle felter mangler eller er forkerte", fields: errors },
      { status: 422 },
    );
  }

  const lead = parsed.data;

  // Campaign data only with marketing consent. The browser sends a Meta
  // context exactly when the visitor has accepted marketing; without it the
  // campaign is stored as unknown — whatever an old browser may still hold.
  if (!lead.meta?.consent) {
    if (lead.attribution) {
      for (const key of Object.keys(lead.attribution) as (keyof typeof lead.attribution)[]) {
        if (key !== "landing_page") lead.attribution[key] = undefined;
      }
    }
  }

  // Bot trap: a filled honeypot gets a success response so the script has no
  // signal to adapt to, but nothing is stored.
  if (lead.website) {
    logger.warn("lead_honeypot_triggered", {});
    return NextResponse.json({ ok: true, leadId: null });
  }

  if (!isIntakeConfigured()) {
    // Losing a real enquiry silently is unacceptable — log it loudly enough
    // that it can be recovered from the logs, and tell the user honestly.
    logger.error("lead_submit_no_database", {
      lead_type: lead.leadType,
      form: "form" in lead ? lead.formSource : "forsikringstjek",
    });
    const phone = publicValue(siteConfig.contact.phone);
    return NextResponse.json(
      {
        ok: false,
        error: phone
          ? `Vi kunne ikke gemme din henvendelse lige nu. Ring til os på ${phone}, så tager vi den med det samme.`
          : "Vi kunne ikke gemme din henvendelse lige nu. Prøv igen om lidt.",
      },
      { status: 503 },
    );
  }

  const ipPrefix = truncateIp(ip);
  const userAgent = request.headers.get("user-agent");

  try {
    const result =
      "form" in lead
        ? await createCallbackLead({ lead, ipPrefix, userAgent })
        : await createLead({ lead, ipPrefix, userAgent });

    // Meta "Lead" through the Conversions API: only for a lead that was just
    // stored (not a repeated send), only with the visitor's marketing consent,
    // and after the response — measurement never delays or breaks the form.
    if (!result.duplicate && lead.meta?.consent) {
      const meta = lead.meta;
      const formSource = "form" in lead ? lead.formSource : "forsikringstjek";
      after(() =>
        sendMetaLead({
          eventId: meta.eventId,
          formSource,
          sourceUrl: meta.sourceUrl,
          fbp: meta.fbp,
          fbc: meta.fbc,
          clientIp: ip === "unknown" ? null : ip,
          userAgent,
        }),
      );
    }

    // A repeated submission id lands here too, with the lead that already
    // exists. Notification intents are queued by the database, once.
    return NextResponse.json({ ok: true, leadId: result.leadId });
  } catch (error) {
    if (error instanceof IntakeRateLimitedError) {
      return NextResponse.json(
        { ok: false, error: "For mange forsøg. Prøv igen om lidt." },
        { status: 429, headers: { "Retry-After": "600" } },
      );
    }
    const described = describeError(error);
    logger.error("lead_submit_failed", {
      message: described.message,
      lead_type: lead.leadType,
    });
    // No stack traces or database messages leak to the client.
    return NextResponse.json(
      { ok: false, error: "Noget gik galt hos os. Prøv igen om lidt." },
      { status: 500 },
    );
  }
}
