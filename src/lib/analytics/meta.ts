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

/** Meta's own browser ids: `_fbp` (browser) and `_fbc` (contains the fbclid). */
const META_COOKIES = ["_fbp", "_fbc"];

/** Deletes a first-party cookie on every domain level the Pixel may have used. */
function deleteCookie(name: string) {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = new Set<string>(["", host, `.${host}`]);
  for (let i = 1; i < parts.length - 1; i++) domains.add(`.${parts.slice(i).join(".")}`);
  for (const d of domains) {
    document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
  }
}

/**
 * Keeps Meta in line with the visitor's current choice.
 *
 * Withdrawn or refused: the Pixel already running in this page is told to
 * hold everything (`consent revoke`), and Meta's cookies are deleted — the
 * server sends no Conversions API event either, because the browser no longer
 * sends a Meta context with the lead. Granted again: the Pixel resumes.
 */
export function applyMetaConsent(marketing: boolean) {
  if (typeof window === "undefined") return;
  if (marketing) {
    window.fbq?.("consent", "grant");
    return;
  }
  window.fbq?.("consent", "revoke");
  for (const c of META_COOKIES) deleteCookie(c);
}
