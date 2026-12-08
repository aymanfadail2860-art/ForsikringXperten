import { showFreeWording, siteConfig, phoneIsPublic } from "./site";

/**
 * Global CTA hierarchy. Wording is defined once so the same promise appears
 * everywhere — inconsistent CTA copy is the fastest way to lose a conversion
 * flow's measurability.
 */

export const LEAD_FLOW_PATH = "/forsikringstjek";
export const BOOKING_PATH = "/book";

/**
 * "Gratis" is a price claim. Until it is documented in siteConfig we describe
 * the process instead ("uforpligtende"), which is true regardless.
 */
export const primaryCta = {
  label: showFreeWording ? "Book gratis gennemgang" : "Book gennemgang",
  shortLabel: showFreeWording ? "Book gratis gennemgang" : "Book gennemgang",
  href: LEAD_FLOW_PATH,
} as const;

export const secondaryCta = {
  label: "Book en samtale",
  href: BOOKING_PATH,
} as const;

export const tertiaryCta = phoneIsPublic
  ? ({
      label: "Ring til os",
      href: `tel:${siteConfig.contact.phoneHref.value}`,
    } as const)
  : null;

/**
 * Short reassurance rendered next to the primary CTA.
 * Both halves are true regardless of pricing, so this does not branch on
 * `reviewIsDocumentedFree` — the price claim lives in the CTA label only.
 */
export const ctaTrustLine =
  "Uforpligtende gennemgang · Tager ca. 2 minutter at starte";

/**
 * Segment-specific entry points into the same funnel.
 *
 * The wording mirrors the promise the ads make, so the button a visitor lands
 * on says the thing they clicked for. "Modbud" describes what we produce —
 * an alternative offer held up against the one they have — not a promise that
 * it will be cheaper.
 *
 * Note for analytics: these labels are the `cta_label` dimension, so the
 * values change from this release. Comparisons across the change should be
 * made on `cta_location`, which is stable.
 */
export const segmentCta = {
  private: {
    label: showFreeWording ? "Book gratis gennemgang" : "Book gennemgang",
    href: `${LEAD_FLOW_PATH}?type=privat`,
  },
  business: {
    label: showFreeWording ? "Book gratis risikogennemgang" : "Book risikogennemgang",
    href: `${LEAD_FLOW_PATH}?type=erhverv`,
  },
} as const;

/**
 * Third entry point: the visitor already holds an offer — from their current
 * insurer or a competitor — and wants a second opinion on it.
 *
 * This is a real and very common intent (it is what a "modbud" ad promises),
 * and it converts better than a generic review because the visitor already
 * has the document in hand. It runs through the same funnel; only the framing
 * differs.
 */
export const offerReviewCta = {
  label: "Jeg har fået et tilbud, jeg vil have set efter",
  shortLabel: "Få et tilbud vurderet",
  href: `${LEAD_FLOW_PATH}?intent=tilbud`,
} as const;

/**
 * The primary action for a given page. On a segment landing page it carries
 * the segment, so the header button and the sticky bar never send someone
 * who has already chosen Privat or Erhverv back to "what do you want
 * reviewed?". Everywhere else it is the general forsikringstjek.
 */
/**
 * Label of the button that opens the forsikringstjek on /privat and /erhverv
 * (approved 2026-11-30): it says what happens on click — a short
 * questionnaire — instead of promising a booking. Header, sticky bar, hero,
 * offer section and closing band on those two pages all use it.
 */
export const FUNNEL_START_LABEL = "Start forsikringstjek";

/**
 * Pages with the pristjek at the top. Their header button and sticky bar pick
 * the calculator up where the visitor left it (PristjekCta) instead of
 * leaving for the forsikringstjek.
 */
export const PRISTJEK_PATHS = ["/", "/forside-b", "/privat", "/erhverv"];
export const hasPristjek = (pathname: string) => PRISTJEK_PATHS.includes(pathname);

export function ctaForPath(pathname: string): { label: string; shortLabel: string; href: string } {
  // On a landing page the destination carries the segment and the label says
  // what happens next; everywhere else it is the original's label.
  if (pathname === "/privat")
    return { label: FUNNEL_START_LABEL, shortLabel: FUNNEL_START_LABEL, href: segmentCta.private.href };
  if (pathname === "/erhverv")
    return { label: FUNNEL_START_LABEL, shortLabel: FUNNEL_START_LABEL, href: segmentCta.business.href };
  return { label: primaryCta.label, shortLabel: primaryCta.shortLabel, href: primaryCta.href };
}
