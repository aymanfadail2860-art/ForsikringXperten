/**
 * Central site configuration.
 *
 * ⚠️ PLACEHOLDER POLICY
 * Everything marked `verified: false` is NOT confirmed business information.
 * Nothing unverified is rendered on the public site — see `publicCompanyFacts()`
 * and the `<VerifiedOnly>` guard. Fill in the real values, flip `verified` to
 * true, and the information appears automatically.
 *
 * Never invent: CVR, address, phone, certifications, partnerships, ratings,
 * customer counts or review scores. Insurance is a regulated industry and
 * undocumented claims are a legal risk, not a copy problem.
 */

export type VerifiableValue<T> = {
  value: T;
  /** Set to true only when the value is documented and legally safe to publish. */
  verified: boolean;
  /** Internal note explaining what is missing. Never rendered publicly. */
  note?: string;
};

const unverified = <T,>(value: T, note: string): VerifiableValue<T> => ({
  value,
  verified: false,
  note,
});

const verified = <T,>(value: T): VerifiableValue<T> => ({ value, verified: true });

export const siteConfig = {
  siteName: "ForsikringsXperten",
  /** Used in <title> templates and structured data. */
  legalName: unverified(
    "Forsikringxperten",
    "Registreret selskabsnavn mangler — udfyld med navnet fra CVR-registret.",
  ),
  domain: "forsikringxperten.dk",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://forsikringxperten.dk",
  locale: "da_DK",
  language: "da",

  description:
    "Få gennemgået dine forsikringer af en rådgiver, og se om pris, dækning og løsning stadig passer til din situation.",

  contact: {
    phone: unverified(
      "+45 00 00 00 00",
      "Telefonnummer mangler. Indtil det er udfyldt, skjules alle ring-op CTA'er.",
    ),
    /** E.164 format for tel: links. */
    phoneHref: unverified("+4500000000", "Følger telefonnummeret."),
    email: unverified(
      "kontakt@forsikringxperten.dk",
      "Bekræft at postkassen findes og overvåges, før den vises offentligt.",
    ),
    openingHours: unverified(
      "Man–tors 9–16, fre 9–15",
      "Bekræft faktiske åbningstider.",
    ),
  },

  company: {
    cvr: unverified("00000000", "CVR-nummer mangler."),
    addressLine: unverified("Gadenavn 1", "Adresse mangler."),
    postalCode: unverified("0000", "Postnummer mangler."),
    city: unverified("By", "By mangler."),
    country: verified("Danmark"),
  },

  social: {
    linkedin: unverified("", "LinkedIn-profil mangler."),
  },

  /**
   * How the business actually operates. This drives the compliance-sensitive
   * copy on the site. Getting this wrong creates a misleading impression of
   * market coverage — read `docs/COMPLIANCE.md` before changing it.
   */
  businessModel: {
    /**
     * "unknown" until documented. Determines whether we may describe the
     * service as covering several providers at all.
     *
     * - "single-provider"  : tied to one insurance company
     * - "multi-provider"   : works with a defined, listed set of companies
     * - "independent"      : legally independent advice (kræver dokumentation)
     * - "unknown"          : no market-coverage claims are rendered
     */
    providerRelationship: "unknown" as
      | "single-provider"
      | "multi-provider"
      | "independent"
      | "unknown",
    /** Names of providers we may publicly say we work with. Empty = say nothing. */
    namedProviders: [] as string[],
    /** Is the insurance review actually free for the customer? */
    /**
     * BUSINESS STATUS: is the review documented as free? Still pending the
     * owner's business confirmation (docs/copy/arbejdsudkast.md, point 14).
     * Whether the word is SHOWN is a separate choice — see `contentReview`.
     */
    reviewIsFree: unverified(
      true,
      "Afventer ejerens forretningsmæssige bekræftelse af, at gennemgangen er gratis.",
    ),
    /** Set true only if a registration (fx Finanstilsynet) is documented. */
    registrations: [] as { label: string; register: string; number: string }[],
  },

  /**
   * Service commitments.
   *
   * These are promises to the customer, so they follow the same rule as every
   * other fact: nothing is shown until the business confirms it can keep it.
   * A response time on the front page that nobody honours costs more trust
   * than saying nothing at all.
   */
  service: {
    responseTime: unverified(
      "inden for 1-2 hverdage",
      "Bekræft den faktiske svartid, før den loves på forsiden. Formuleres som den vises, fx 'inden for 24 timer på hverdage'.",
    ),
    /** Do we handle cancellation and transfer if the customer switches? */
    handlesSwitching: unverified(
      true,
      "Bekræft at vi reelt håndterer opsigelse og flytning. Fjerner den største skifte-indvending, men må kun loves hvis det holder.",
    ),
    /** May we review an offer the customer has already received elsewhere? */
    reviewsExistingOffers: verified(true),
  },

  /**
   * Advisors shown on the site. Empty until there are real people with real
   * consent to be named — a stock photo captioned as "our advisor" is a
   * fabricated credential, not a design placeholder.
   */
  advisors: [] as {
    name: string;
    role: string;
    /** Path under /public. */
    image?: string;
    background?: string;
    linkedin?: string;
  }[],

  /**
   * Real social proof only. Leave at zero/empty until documented numbers exist.
   * Nothing here is rendered while `verified` is false.
   */
  socialProof: {
    reviewScore: unverified(
      null as number | null,
      "Ingen dokumenteret anmeldelsesscore. Må ikke vises.",
    ),
    reviewCount: unverified(
      null as number | null,
      "Ingen dokumenteret antal anmeldelser. Må ikke vises.",
    ),
    customerCount: unverified(
      null as number | null,
      "Ingen dokumenteret kundetal. Må ikke vises.",
    ),
  },

  /**
   * DISPLAY CHOICES for the owner's content review of the Lovable original.
   *
   * These decide what the preview shows. They are not business
   * confirmations: a claim shown here is still pending until its own field
   * above is verified. Changing one of them changes visible content and
   * needs the owner's yes (docs/overdragelse.md, "Arbejdsaftale").
   */
  contentReview: {
    /** Show "gratis" as in the Lovable original, although `reviewIsFree` is pending. */
    showFreeWording: true,
  },

  analytics: {
    gtmId: process.env.NEXT_PUBLIC_GTM_ID ?? "",
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
    linkedInPartnerId: process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? "",
    clarityId: process.env.NEXT_PUBLIC_CLARITY_ID ?? "",
  },

  booking: {
    /**
     * External booking URL (fx Calendly) used until a native calendar
     * integration is configured. See `src/services/calendar`.
     */
    externalUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Returns the value only if it has been verified — otherwise null. */
export function publicValue<T>(v: VerifiableValue<T>): T | null {
  return v.verified ? v.value : null;
}

/** True when a phone number is confirmed and "Ring til os" CTAs may render. */
export const phoneIsPublic = siteConfig.contact.phone.verified;
export const emailIsPublic = siteConfig.contact.email.verified;

/**
 * The word "gratis" may only appear in CTA copy when it is documented.
 * Falls back to "uforpligtende", which describes the process, not the price.
 */
export const reviewIsDocumentedFree = siteConfig.businessModel.reviewIsFree.verified;

/**
 * Whether "gratis" is shown. True when it is documented, or when the owner
 * has chosen to show the original wording for review. Use this for display;
 * use `reviewIsDocumentedFree` for anything that states a confirmed fact.
 */
export const showFreeWording =
  reviewIsDocumentedFree || siteConfig.contentReview.showFreeWording;

/**
 * The response-time promise, or null while unconfirmed. Callers render the
 * surrounding sentence only when this returns a value.
 */
export const publicResponseTime = siteConfig.service.responseTime.verified
  ? siteConfig.service.responseTime.value
  : null;

/** True only when we have confirmed we handle cancellation and transfer. */
export const handlesSwitching = siteConfig.service.handlesSwitching.verified;

/** Advisors are shown only when real people have been added. */
export const hasAdvisors = siteConfig.advisors.length > 0;

/**
 * Full postal address, or null when incomplete. Used for structured data and
 * the footer — a half-filled address is worse than none.
 */
export function publicAddress() {
  const { addressLine, postalCode, city, country } = siteConfig.company;
  if (!addressLine.verified || !postalCode.verified || !city.verified) return null;
  return {
    streetAddress: addressLine.value,
    postalCode: postalCode.value,
    addressLocality: city.value,
    addressCountry: country.value,
  };
}
