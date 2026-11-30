"use client";

import { readConsent } from "./consent";
import { getAttribution } from "@/lib/attribution/attribution";

/**
 * Meta (Facebook/Instagram) lead measurement — browser side.
 *
 * - "Lead" is sent only AFTER the server has confirmed the enquiry is stored.
 * - Only with marketing consent. Without it, nothing goes to Meta and the
 *   form works exactly the same.
 * - The event ID is derived from the submission id, so the browser Pixel and
 *   the server (Conversions API) send the same "Lead" with the same ID and
 *   Meta counts it once — also when a send is retried.
 * - No contact details, free text or insurance answers in the event: the only
 *   parameter is which form it came from.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function metaLeadEventId(submissionId: string): string {
  return `lead.${submissionId}`;
}

function cookie(name: string): string | undefined {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]!) : undefined;
}

export type MetaLeadContext = {
  eventId: string;
  consent: true;
  fbp?: string;
  fbc?: string;
  /** Page the lead was sent from, without query string. */
  sourceUrl: string;
};

/**
 * What the server needs to send the same Lead through the Conversions API.
 * Undefined without marketing consent — then the server sends nothing.
 */
export function metaLeadContext(submissionId: string): MetaLeadContext | undefined {
  if (typeof window === "undefined" || !readConsent()?.marketing) return undefined;
  const attribution = getAttribution();
  let fbc = cookie("_fbc");
  if (!fbc && attribution.fbclid) {
    // Meta's documented format when the click id is known but the cookie is not.
    const t = Date.parse(attribution.first_seen_at ?? "") || Date.now();
    fbc = `fb.1.${t}.${attribution.fbclid}`;
  }
  return {
    eventId: metaLeadEventId(submissionId),
    consent: true,
    fbp: cookie("_fbp"),
    fbc,
    sourceUrl: `${window.location.origin}${window.location.pathname}`,
  };
}

/** Browser Pixel "Lead", after the server has confirmed the save. */
export function trackMetaLead(submissionId: string, formSource: string) {
  if (typeof window === "undefined" || !readConsent()?.marketing || !window.fbq) return;
  window.fbq("track", "Lead", { content_name: formSource }, { eventID: metaLeadEventId(submissionId) });
}
