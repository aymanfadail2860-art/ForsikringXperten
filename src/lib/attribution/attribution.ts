"use client";

import { readConsent } from "@/lib/analytics/consent";

/**
 * Campaign attribution (utm_*, fbclid, gclid, msclkid, referrer).
 *
 * Consent rule (2026-11-30): campaign data is written to the browser ONLY
 * after the visitor has actively accepted marketing. Before a choice, and
 * after "Kun nødvendige", it lives in memory for the current page session
 * and is never sent with a lead — the lead is stored with its campaign as
 * "unknown". Accepting marketing later in the same visit persists what was
 * captured on arrival; withdrawing it clears everything stored.
 *
 * The page the visit started on (a path on our own site, no identifiers) is
 * kept in memory and sent with the lead either way, so the advisor still
 * sees which landing page the enquiry came from.
 *
 * First touch is stored once and never overwritten — that is what lets us
 * answer "which ad produced this lead" weeks later. Last touch is captured
 * separately for later reporting.
 */

export const ATTRIBUTION_KEY = "fx_attribution";
export const LAST_TOUCH_KEY = "fx_attribution_last";

export type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  fbclid?: string;
  msclkid?: string;
  landing_page?: string;
  referrer?: string;
  first_seen_at?: string;
};

const PARAM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
  "msclkid",
] as const;

/** This page session only — never written to storage without consent. */
let sessionFirst: Attribution | null = null;
let sessionLast: Attribution | null = null;

function readParams(search: string): Attribution {
  const params = new URLSearchParams(search);
  const out: Attribution = {};
  for (const key of PARAM_KEYS) {
    const value = params.get(key);
    // Cap length: these end up in the database and in logs.
    if (value) out[key] = value.slice(0, 200);
  }
  return out;
}

function safeRead(key: string): Attribution | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: Attribution) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked — attribution degrades to "none", never breaks the form */
  }
}

function safeRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* nothing to remove */
  }
}

const marketingAllowed = () => readConsent()?.marketing === true;

/** Writes this session's first/last touch to storage. Only with marketing consent. */
function persistSession() {
  if (!marketingAllowed()) return;
  if (sessionFirst && !safeRead(ATTRIBUTION_KEY)?.first_seen_at) safeWrite(ATTRIBUTION_KEY, sessionFirst);
  if (sessionLast) safeWrite(LAST_TOUCH_KEY, sessionLast);
}

/**
 * Called on every navigation. Keeps the visit's campaign data in memory, and
 * persists it only if marketing consent has been given.
 */
export function captureAttribution(pathname: string, search: string) {
  if (typeof window === "undefined") return;

  const params = readParams(search);
  const referrer =
    document.referrer && !document.referrer.includes(window.location.host)
      ? document.referrer.slice(0, 300)
      : undefined;
  const now = new Date().toISOString();

  if (!sessionFirst) {
    sessionFirst = { ...params, landing_page: pathname, referrer, first_seen_at: now };
  }
  // Last touch is only meaningful when a new campaign or external referrer appears.
  if (Object.keys(params).length > 0 || referrer) {
    sessionLast = { ...params, landing_page: pathname, referrer, first_seen_at: now };
  }
  persistSession();
}

/**
 * Removes stored campaign data. Called when marketing consent is withdrawn
 * or refused, and on load if a stored choice says "no marketing".
 */
export function clearStoredAttribution() {
  if (typeof window === "undefined") return;
  safeRemove(ATTRIBUTION_KEY);
  safeRemove(LAST_TOUCH_KEY);
}

/** Keeps storage in line with the current choice. */
export function applyAttributionConsent(marketing: boolean) {
  if (typeof window === "undefined") return;
  if (marketing) persistSession();
  else clearStoredAttribution();
}

/** The path the visit started on — no identifiers, sent with every lead. */
export function getSessionLandingPage(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return sessionFirst?.landing_page ?? safeRead(ATTRIBUTION_KEY)?.landing_page;
}

/**
 * Attribution submitted alongside a lead. With marketing consent: the stored
 * first touch (or this visit's, if storage is blocked). Without: only the
 * landing page — the campaign stays unknown.
 */
export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  if (!marketingAllowed()) {
    const landing_page = getSessionLandingPage();
    return landing_page ? { landing_page } : {};
  }
  return safeRead(ATTRIBUTION_KEY) ?? sessionFirst ?? {};
}

export function getLastTouchAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  if (!marketingAllowed()) return {};
  return safeRead(LAST_TOUCH_KEY) ?? sessionLast ?? {};
}

/** Test hook: forget this page session. */
export function __resetSessionAttribution() {
  sessionFirst = null;
  sessionLast = null;
}
