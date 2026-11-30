import { siteConfig } from "@/config/site";

/**
 * The tracking services that are actually switched on — one list, read by the
 * cookie banner and the cookie policy, so the two can never disagree.
 *
 * A service is active when its id is set at build time (see .env.example).
 * Mirrors TagScripts: statistics services load only with analytics consent,
 * marketing services only with marketing consent.
 */

export type TrackingPartner = {
  /** Tool name as the visitor would recognise it. */
  name: string;
  /** The company that receives the data. */
  company: string;
  /** What we use it for, in plain Danish. */
  purpose: string;
  /** What it stores in the browser, and for how long. */
  storage: string;
  /** Our own processing, not a partner: listed in the policy, not as a partner. */
  ownProcessing?: boolean;
};

export function activeTrackingPartners(): {
  statistics: TrackingPartner[];
  marketing: TrackingPartner[];
} {
  const a = siteConfig.analytics;
  const statistics: TrackingPartner[] = [];
  const marketing: TrackingPartner[] = [];

  if (a.gtmId)
    statistics.push({
      name: "Google Tag Manager",
      company: "Google Ireland",
      purpose: "Indlæser de statistikværktøjer, der er sat op i vores Tag Manager, når du har sagt ja til statistik.",
      storage: "Gemmer ingen cookies selv.",
    });
  if (a.ga4Id)
    statistics.push({
      name: "Google Analytics",
      company: "Google Ireland",
      purpose: "Måler, hvilke sider der bliver brugt, og hvor folk falder fra.",
      storage: "Cookies _ga og _ga_<id>, op til 2 år.",
    });
  if (a.clarityId)
    statistics.push({
      name: "Microsoft Clarity",
      company: "Microsoft",
      purpose: "Viser anonymt, hvordan siden bliver brugt (klik og scroll).",
      storage: "Cookies _clck (1 år) og _clsk (1 dag).",
    });

  if (a.metaPixelId)
    marketing.push({
      name: "Meta Pixel og Conversions API",
      company: "Meta Platforms Ireland",
      purpose:
        "Måler, om en annonce på Facebook eller Instagram førte til en henvendelse, og kan bruges til at vise vores annoncer. Ved en henvendelse sendes kun hændelsen \"Lead\" med formulartypen, din IP-adresse, browser og Metas egne id'er — aldrig navn, telefon, e-mail eller dine svar.",
      storage: "Cookies _fbp og _fbc (Metas id'er, 90 dage). Slettes, hvis du trækker dit samtykke tilbage.",
    });
  if (a.linkedInPartnerId)
    marketing.push({
      name: "LinkedIn Insight Tag",
      company: "LinkedIn Ireland",
      purpose: "Måler, om en annonce på LinkedIn førte til et besøg eller en henvendelse.",
      storage: "LinkedIns cookies, bl.a. li_fat_id (30 dage) og bcookie (1 år).",
    });

  // Always part of "Statistik": our own count of how far people get in the questionnaire.
  statistics.push({
    name: "Vores egen trinstatistik",
    company: "os selv",
    purpose:
      "Tæller, hvilke trin i forsikringstjekket der bliver vist og gennemført, så vi kan se, hvor det er besværligt. Uden navn, telefon eller e-mail.",
    storage: "Et tilfældigt sessionsnummer i din browser, indtil du lukker fanen.",
    ownProcessing: true,
  });

  // Always part of "Markedsføring": our own record of which ad you came from.
  marketing.push({
    name: "Vores egen kampagnesporing",
    company: "os selv",
    purpose:
      "Husker, hvilken annonce eller kampagne du kom fra, så vi kan se, hvilke annoncer der giver henvendelser. Knyttes til din henvendelse, hvis du sender en.",
    storage:
      "Kampagneparametrene fra adressen (fx utm_campaign og fbclid) i din browsers lokale lager, indtil du trækker samtykket tilbage. Uden samtykke gemmes intet, og henvendelsen registreres uden kampagne.",
    ownProcessing: true,
  });

  return { statistics, marketing };
}
