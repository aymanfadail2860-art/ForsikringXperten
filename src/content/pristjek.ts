/**
 * Pristjekket — the calculator that runs through the front page, /privat and
 * /erhverv (owner's brief 2026-12-08: "beregneren er sidens røde tråd").
 *
 * What it calculates, and nothing more:
 *   • The customer's own yearly price: each amount they type, per month × 12
 *     or per year as typed, summed.
 *   • A scenario the customer chooses: what 5, 10 or 15 % lower would be, in
 *     kroner. Always labelled "Regneeksempel" — it is arithmetic on their own
 *     number, not an estimate of what they can save. We have no documented
 *     basis for a savings estimate, so the site does not show one.
 */

export type Segment = "privat" | "erhverv";
export type Period = "md" | "aar";

export type Product = { id: string; label: string; hint?: string };

export const pristjekProducts: Record<Segment, Product[]> = {
  privat: [
    { id: "bil", label: "Bil" },
    { id: "hus", label: "Hus" },
    { id: "indbo", label: "Indbo" },
    { id: "ulykke", label: "Ulykke" },
    { id: "rejse", label: "Rejse" },
    { id: "andet", label: "Andet", hint: "fx hund, sundhed eller campingvogn" },
  ],
  erhverv: [
    { id: "ansvar", label: "Erhvervsansvar" },
    { id: "arbejdsskade", label: "Arbejdsskade" },
    { id: "bygning", label: "Bygning og løsøre" },
    { id: "driftstab", label: "Driftstab" },
    { id: "flaade", label: "Firmabiler" },
    { id: "andet", label: "Andet", hint: "fx cyber, entreprise eller transport" },
  ],
};

export const productLabel = (segment: Segment, id: string) =>
  pristjekProducts[segment].find((p) => p.id === id)?.label ?? id;

/** Scenario percentages the customer can try. 10 % is preselected. */
export const scenarioOptions = [5, 10, 15] as const;

/** Parse a Danish amount ("1.250", "1250 kr", "1 250,50") to whole kroner. */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/kr\.?/gi, "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n);
}

/** The highest amount we accept per line (per year), to catch typos like an extra zero. */
export const MAX_YEARLY_PER_LINE = 2_000_000;

export const yearly = (amount: number, period: Period) => (period === "md" ? amount * 12 : amount);

export function scenario(totalYearly: number, pct: number) {
  const lowerYearly = Math.round((totalYearly * pct) / 100);
  return { lowerYearly, lowerMonthly: Math.round(lowerYearly / 12), newYearly: totalYearly - lowerYearly };
}

export const kr = (n: number) => `${n.toLocaleString("da-DK")} kr.`;

/* ------------------------------------------------------------------ */
/* Copy                                                                 */
/* ------------------------------------------------------------------ */

export const pristjekCopy = {
  title: "Pristjek",
  segment: {
    heading: "Hvad vil du tjekke?",
    privat: { label: "Mine egne forsikringer", sub: "Bil, hus, indbo, ulykke" },
    erhverv: { label: "Virksomhedens forsikringer", sub: "Ansvar, arbejdsskade, biler, bygning" },
  },
  products: {
    privat: { heading: "Hvilke forsikringer betaler du for?", lead: "Vælg en eller flere." },
    erhverv: { heading: "Hvilke forsikringer har virksomheden?", lead: "Vælg en eller flere." },
    next: "Videre til beløb",
    none: "Vælg mindst én forsikring",
  },
  prices: {
    privat: { heading: "Hvad betaler du?", lead: "Skriv beløbet, som det står på din opkrævning eller i netbanken." },
    erhverv: { heading: "Hvad betaler virksomheden?", lead: "Skriv præmien, som den står på opkrævningen." },
    carHeading: "Skriv beløbet fra din opkrævning",
    perMonth: "pr. md.",
    perYear: "pr. år",
    totalLabel: "Samlet årspris",
    whereTitle: "Hvor finder jeg beløbet?",
    where: [
      "I netbanken under Betalingsservice eller dine faste betalinger.",
      "I forsikringsselskabets app eller på din side hos selskabet.",
      "På policen eller den seneste opkrævning, ofte øverst.",
    ],
    monthlyNote: "Betaler du hver måned? Hos nogle selskaber koster det et tillæg i forhold til at betale én gang om året.",
    next: "Se min årspris",
    unknown: "Jeg kender ikke min pris",
    needOne: "Skriv mindst ét beløb – eller vælg “Jeg kender ikke min pris”.",
    invalid: "Skriv beløbet i hele kroner, fx 850",
    tooHigh: "Beløbet ser meget højt ud – tjek, om der er et nul for meget",
    privacy: "Vi gemmer ikke dine tal, før du selv beder om at blive ringet op.",
  },
  result: {
    eyebrow: "Din årspris",
    youPay: { privat: "Du betaler ca.", erhverv: "I betaler ca." },
    perYear: "om året",
    forProducts: "for",
    missing: (n: number) => (n === 1 ? "1 forsikring uden beløb er ikke regnet med." : `${n} forsikringer uden beløb er ikke regnet med.`),
    scenarioTitle: "Regneeksempel",
    scenarioLead: "Hvad ville en lavere pris betyde?",
    scenarioLine: (pct: number) => `Hvis prisen var ${pct} % lavere:`,
    scenarioPer: (yearly: string, monthly: string) => `${yearly} mindre om året – ${monthly} om måneden`,
    scenarioNote: {
      privat: "Et regnestykke på dit eget beløb – ikke et tilbud. Om du kan få en lavere pris, afhænger af den dækning og selvrisiko, du har brug for.",
      erhverv: "Et regnestykke på jeres eget beløb – ikke et tilbud. Om I kan få en lavere pris, afhænger af den dækning og selvrisiko, I har brug for.",
    },
    howTitle: "Sådan er tallet regnet",
    howMonthly: (label: string, amount: string, y: string) => `${label}: ${amount} pr. md. × 12 = ${y}`,
    howYearly: (label: string, amount: string) => `${label}: ${amount} pr. år`,
    advisorTitle: "Det kan rådgiveren hjælpe med herfra",
    advisor: {
      privat: [
        "Finde din selvrisiko og dækning i policen, så du ved, hvad prisen dækker.",
        "Undersøge, om du kan få den dækning, du har brug for, til en lavere pris.",
        "Se efter overlap – fx ulykkesdækning både privat og via jobbet.",
      ],
      erhverv: [
        "Holde dækningen op mod det arbejde, I laver i dag – ansatte, udstyr og opgaver.",
        "Undersøge, om I kan få den dækning, I har brug for, til en lavere pris.",
        "Finde huller og overlap, fx værktøj i bilerne eller en solgt maskine på policen.",
      ],
    },
    cta: "Få en rådgiver til at gennemgå min pris",
    edit: "Ret beløb",
  },
  unknown: {
    heading: "Helt i orden – du behøver ikke kende beløbet",
    lead: "Rådgiveren kan finde det sammen med dig i telefonen. Vil du selv kigge først, står beløbet typisk her:",
    cta: "Bliv ringet op uden beløb",
    back: "Jeg har fundet beløbet",
  },
  contact: {
    heading: { privat: "Få din pris gennemgået", erhverv: "Få virksomhedens pris gennemgået" },
    lead: {
      privat: "En rådgiver ringer dig op og gennemgår pris, selvrisiko og dækning med dig – med de tal, du har skrevet.",
      erhverv: "En rådgiver ringer op og gennemgår pris, selvrisiko og dækning med jer – med de tal, I har skrevet.",
    },
    cta: "Ring mig op",
    summaryTitle: "Det sender du med",
    noAmounts: "Ingen beløb – rådgiveren finder dem med dig",
    edit: "Ret",
  },
  back: "Tilbage",
  stepOf: (n: number, total: number) => `Trin ${n} af ${total}`,
  /** Resume buttons further down the page. */
  resume: {
    start: "Tjek din årspris",
    continue: "Fortsæt pristjekket",
    result: "Få din pris gennemgået",
    done: "Se din henvendelse",
  },
};
