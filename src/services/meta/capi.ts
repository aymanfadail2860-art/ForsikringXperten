import "server-only";
import { logger } from "@/lib/observability/logger";

/**
 * Meta Conversions API — server side of the "Lead" event.
 *
 * Sent only when:
 *   - the lead has just been stored (not for a repeated submission id),
 *   - the visitor had given marketing consent (the browser says so in
 *     `meta.consent`; without it the browser sends no `meta` at all),
 *   - META_PIXEL_ID (or NEXT_PUBLIC_META_PIXEL_ID) and META_CAPI_ACCESS_TOKEN
 *     are configured on the server.
 *
 * Same event name ("Lead") and same event ID as the browser Pixel, so Meta
 * deduplicates the two. user_data holds only what Meta needs to attribute the
 * click — IP, user agent, the _fbp/_fbc browser ids — never name, phone,
 * e-mail, free text or insurance answers.
 */

export type MetaLeadInput = {
  eventId: string;
  formSource: string;
  sourceUrl?: string;
  fbp?: string;
  fbc?: string;
  clientIp?: string | null;
  userAgent?: string | null;
};

export function metaCapiConfig() {
  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
  const token = process.env.META_CAPI_ACCESS_TOKEN || "";
  return {
    enabled: Boolean(pixelId && token),
    pixelId,
    token,
    testEventCode: process.env.META_TEST_EVENT_CODE || undefined,
    endpoint: process.env.META_CAPI_ENDPOINT || "https://graph.facebook.com/v21.0",
  };
}

/** The event exactly as sent. Exported for tests. */
export function buildMetaLeadEvent(input: MetaLeadInput, now = Date.now()) {
  let url: string | undefined;
  if (input.sourceUrl) {
    try {
      const u = new URL(input.sourceUrl);
      url = `${u.origin}${u.pathname}`; // never the query string
    } catch {
      url = undefined;
    }
  }
  const userData: Record<string, string> = {};
  if (input.clientIp) userData.client_ip_address = input.clientIp;
  if (input.userAgent) userData.client_user_agent = input.userAgent.slice(0, 400);
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;
  return {
    event_name: "Lead",
    event_time: Math.floor(now / 1000),
    event_id: input.eventId,
    action_source: "website",
    ...(url ? { event_source_url: url } : {}),
    user_data: userData,
    custom_data: { content_name: input.formSource },
  };
}

export async function sendMetaLead(input: MetaLeadInput): Promise<"sent" | "skipped" | "failed"> {
  const cfg = metaCapiConfig();
  if (!cfg.enabled) return "skipped";
  const body = {
    data: [buildMetaLeadEvent(input)],
    ...(cfg.testEventCode ? { test_event_code: cfg.testEventCode } : {}),
    // In the body, not the URL, so the token never ends up in access logs.
    access_token: cfg.token,
  };
  try {
    const res = await fetch(`${cfg.endpoint}/${encodeURIComponent(cfg.pixelId)}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      logger.warn("meta_capi_failed", { status: res.status });
      return "failed";
    }
    logger.info("meta_capi_sent", { event_id: input.eventId, form_source: input.formSource });
    return "sent";
  } catch (e) {
    logger.warn("meta_capi_failed", { message: e instanceof Error ? e.message : String(e) });
    return "failed";
  }
}
