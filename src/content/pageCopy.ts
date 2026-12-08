/**
 * Copy for the front page and the two segment landing pages — the Lovable
 * original (forsikring-savings-guide.lovable.app), restored verbatim for the
 * owner's review.
 *
 * Every string here is taken from the original's published source. Nothing is
 * shortened, softened or hidden: the owner reviews the complete page and
 * decides what changes. Questions about documentation (ratings, savings,
 * cases, credentials, response time, phone, CVR) are collected in
 * docs/copy/arbejdsudkast.md — they are not acted on here without an explicit
 * yes. See "Arbejdsaftale" in docs/overdragelse.md.
 *
 * Route mapping: the original links to /book-moede, /kontakt,
 * /beregn-besparelse, /kundehistorier and /privat-/erhvervsforsikringer. In
 * this project the booking buttons go into the forsikringstjek (with the
 * segment chosen on /privat and /erhverv), "Bliv ringet op" scrolls to the
 * call-me-back form on the same page, and Privat/Erhverv are /privat and
 * /erhverv.
 */

export const FUNNEL = "/forsikringstjek";
export const FUNNEL_PRIVAT = "/forsikringstjek?type=privat";
export const FUNNEL_ERHVERV = "/forsikringstjek?type=erhverv";
/** Anchor of the call-me-back form on each page. */
export const CALLBACK_ANCHOR = "#ring-op";
/** Anchor of the savings calculator on the front page. */
export const CALCULATOR_HREF = "/#beregner";
/** The calculator, opened with the segment already chosen (from /privat). */
export const CALCULATOR_PRIVAT_HREF = "/?segment=privat#beregner";

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

/** Contact details as they appear in the original's footer and mobile bar. */
export const originalContact = {
  // 2026-12-08: the original's +45 70 12 34 56 and kontakt@forsikringxperten.dk
  // are placeholders (no confirmed number; the domain is not registered), and
  // CVR 00000000 is not a CVR. They are no longer shown; the footer and the
  // sticky bar lead to the callback form instead. Fill in from
  // docs/udfyldningsliste.md before public traffic.
  phone: "",
  tel: "",
  email: "",
  footerDescription:
    "Vi gennemgår dine forsikringer med dig – pris, selvrisiko og dækning – og undersøger, om du kan få den dækning, du har brug for, til en lavere pris. Ingen binding.",
  copyright: "ForsikringsXperten · Forsikringsformidling",
};

/** The footer's "Tryghed" column, and the trust checklist on the front page. */
export const trustList = [
  // 2026-12-08: only what holds without documentation. "100 % gratis",
  // "Certificeret", "GDPR-sikker" and "Svar inden for 24 timer" are removed
  // until documented (see docs/copy/fjernet-indhold.md).
  "Ingen binding",
  "Du bestemmer selv, om du vil ændre noget",
  "Vi ringer kun om din henvendelse",
  "Krypteret forbindelse (HTTPS)",
];

export const ctaBandDefaults = {
  title: "Vil du have dine forsikringer gennemgået?",
  subtitle: "En rådgiver gennemgår pris, selvrisiko og dækning med dig. Ingen binding.",
  primary: "Book gratis gennemgang",
  secondary: "Bliv ringet op",
  checks: ["Uforpligtende", "Du bestemmer selv, om du vil ændre noget"],
};

export const leadFormCopy = {
  heading: "Bliv ringet op",
  cta: "Ring mig op",
  // Rewritten 2026-12-08 (owner's mandate for the night's work): says what
  // happens, no unconfirmed "gratis", time or certification promises.
  lead: "Skriv, hvordan vi fanger dig. En rådgiver ringer og gennemgår pris, selvrisiko og dækning med dig.",
  phoneHint: "En rådgiver ringer dig op om din henvendelse – ikke om andet.",
  consent:
    "Jeg accepterer, at ForsikringsXperten må kontakte mig om min henvendelse og behandle mine oplysninger efter privatlivspolitikken.",
  footnote: "Ingen binding. Du bestemmer selv, om du vil ændre noget.",
  thanksTitle: "Tak – vi har modtaget din henvendelse",
  thanksBody:
    "En rådgiver ringer dig op på det nummer, du har skrevet, og gennemgår pris, selvrisiko og dækning med dig. Du er ikke bundet til noget.",
  errors: {
    name: "Skriv dit navn",
    phone: "Skriv et gyldigt telefonnummer",
    email: "Skriv en gyldig e-mail",
    consent: "Sæt flueben, så vi må ringe dig op om din henvendelse",
  },
};

/* ------------------------------------------------------------------ */
/* Front page                                                          */
/* ------------------------------------------------------------------ */

export type FrontVariant = "a" | "b";

/**
 * "/" carries the original headline. "/forside-b" is the A/B version agreed
 * earlier, which differs only in the headline.
 */
export const frontHooks: Record<FrontVariant, string> = {
  a: "Betaler du for meget for dine forsikringer?",
  b: "Hvad betaler du for – og hvad står du selv med?",
};

export const frontCopy = {
  meta: {
    title: "Forsikringxperten | Gratis forsikringstjek – spar op til 35 %",
    description:
      "Betaler du for meget for dine forsikringer? Få en gratis, uvildig gennemgang af dine private forsikringer eller erhvervsforsikringer. Ingen binding – tager 2 minutter.",
  },
  badge: "4,9/5 baseret på 500+ kunder",
  lead: "Vi sammenligner dine forsikringer og finder de bedste løsninger – uden at det koster dig noget. Vores kunder sparer i gennemsnit 4.300 kr. om året.",
  primary: "Book gratis gennemgang",
  secondary: "Bliv ringet op",
  checks: ["100 % gratis", "Ingen binding", "Tager kun 2 minutter"],
  card: {
    label: "Din årlige besparelse",
    value: 4300,
    suffix: " kr.",
    trend: "-27 %",
    bars: [42, 55, 48, 66, 60, 78, 72, 90],
    tiles: [
      { icon: "star", value: 4.9, decimals: 1, suffix: "/5", label: "Tilfredshed" },
      { icon: "users", value: 500, decimals: 0, suffix: "+", label: "Kunder" },
      { icon: "building", value: 180, decimals: 0, suffix: "+", label: "Virksomheder" },
    ],
    badges: ["Certificeret rådgiver", "GDPR", "SSL"],
    image: {
      src: "/images/hero-advisor.jpg",
      alt: "Certificeret forsikringsrådgiver fra Forsikringxperten på kontor",
    },
  },
  stats: [
    { value: 4.9, decimals: 1, suffix: "/5", label: "Gennemsnitlig kundetilfredshed" },
    { value: 500, decimals: 0, suffix: "+", label: "Glade kunder" },
    { value: 5000, decimals: 0, suffix: "+", label: "Forsikringer gennemgået" },
    { value: 4300, decimals: 0, suffix: " kr.", label: "Gennemsnitlig årlig besparelse" },
  ],
  logos: ["Nordvest Byg", "Havnegade Group", "Søgaard Landbrug", "Lyngby Ejendomme", "TransNord", "Kontorhuset"],
  steps: {
    heading: "Sådan fungerer det",
    lead: "Tre enkle trin. Du bruger to minutter – vi bruger timerne på markedet.",
    items: [
      {
        icon: "file",
        title: "1. Du sender dine policer",
        text: "Upload eller fortæl os, hvad du har i dag. Det tager 2 minutter – vi klarer resten.",
      },
      {
        icon: "trend",
        title: "2. Vi sammenligner markedet",
        text: "En certificeret rådgiver gennemgår dækning, selvrisiko og pris på tværs af selskaberne.",
      },
      {
        icon: "calendar",
        title: "3. Du får et klart svar",
        text: "Du får en anbefaling med tal på. Skifter du, klarer vi opsigelse og flytning for dig.",
      },
    ],
    cta: "Book gratis gennemgang",
  },
  calculator: {
    heading: "Beregn din besparelse",
    lead: "Svar på tre hurtige spørgsmål og se, hvor meget du sandsynligvis kan spare om året.",
  },
  trust: {
    heading: "Rådgivning du kan stole på",
    lead: "Vi er registrerede forsikringsformidlere og arbejder ud fra dine interesser – ikke selskabernes salgsmål. Du får altid oplyst, hvilke selskaber vi sammenligner, og hvordan vi honoreres.",
    primary: "Book gratis gennemgang",
    secondary: "Læs om os",
    tiles: [
      { icon: "badge", title: "Certificeret rådgiver", text: "Registreret forsikringsformidler." },
      { icon: "lock", title: "GDPR & SSL", text: "Krypteret og aldrig videresalg af data." },
      { icon: "clock", title: "Svar på 24 timer", text: "Vi vender tilbage samme eller næste hverdag." },
      { icon: "users", title: "Én fast rådgiver", text: "Du taler med den samme hver gang." },
    ],
  },
  segments: {
    heading: "Vi rådgiver privat og erhverv",
    lead: "Fra børnefamilien med hus og to biler til produktionsvirksomheden med 80 ansatte.",
    privat: {
      title: "Privat",
      detail: "Familier, bilister, husejere og lejere.",
      // The original strips "forsikring" from the first six product titles.
      items: ["Bil", "Indbo", "Hus", "Rejse", "Ulykkes", "Sundheds"],
      cta: "Se privatforsikringer",
      href: "/privat",
    },
    erhverv: {
      title: "Erhverv",
      detail: "SMV'er, selvstændige, landbrug, ejendom, transport og produktion.",
      items: [
        "Restaurant & café",
        "Bygge & håndværk",
        "Transport & logistik",
        "Lager & engros",
        "Kontor & service",
        "IT & tech",
      ],
      cta: "Se erhvervsforsikringer",
      href: "/erhverv",
    },
  },
  stories: {
    heading: "Kunder der allerede sparer",
    lead: "Rigtige gennemgange, rigtige tal. Se hvad vi fandt for andre som dig.",
    cta: "Se alle kundehistorier",
  },
  callback: {
    heading: "Bliv ringet op af en ekspert",
    lead: "Ingen salgspres, ingen binding. Bare et konkret svar på, om du betaler for meget – og hvad du kan gøre ved det.",
    points: [
      "Vi ringer inden for 24 timer på hverdage",
      "Du får din besparelse i kroner og øre",
      "Skifter du, klarer vi papirarbejdet",
    ],
  },
};

/** Testimonials from the original. */
export const testimonials = [
  {
    quote: "Sparede 11.400 kr. på under en halv time. Ingen salgssnak – bare tal og rådgivning.",
    name: "Jesper H.",
    role: "Husejer, Odense",
  },
  {
    quote: "Endelig en rådgiver der forklarer forsikring på dansk og ikke i paragraffer.",
    name: "Louise B.",
    role: "Børnefamilie, København",
  },
  {
    quote: "Vores erhvervsprogram blev både billigere og markant bedre dækket.",
    name: "Anders M.",
    role: "Direktør, produktionsvirksomhed",
  },
];

/**
 * Customer cases from the original. The front page shows the first three, as
 * in the original; all six are kept so the "Se alle kundehistorier" page can
 * be built from the same source.
 */
export const customerCases = [
  {
    name: "Familien Kjær, Aarhus",
    segment: "Privat",
    challenge: "Fem policer fordelt på tre selskaber og dobbeltdækning på ulykke og rejse.",
    solution: "Samlet portefølje hos ét selskab med bedre kaskodækning og korrekt indbosum.",
    saving: "9.240 kr./år",
    quote: "Vi troede vi havde styr på det. På 20 minutter fandt de over 9.000 kr. – og vi fik bedre dækning.",
  },
  {
    name: "Nordvest Byg ApS",
    segment: "Håndværk · 14 ansatte",
    challenge: "Manglende entrepriseforsikring og for lav værktøjssum i fem servicebiler.",
    solution: "Samlet erhvervsprogram med flådeaftale og korrekt entreprise- og ansvarsdækning.",
    saving: "48.600 kr./år",
    quote: "Bedre dækning, lavere pris og én kontaktperson. Det burde vi have gjort for år siden.",
  },
  {
    name: "Restaurant Havnegade",
    segment: "Restauration",
    challenge: "Driftstab dækkede kun 3 måneder efter brand — reel genopbygningstid er 9 måneder.",
    solution: "Udvidet driftstab til 12 måneder samt køle-/frostskadedækning.",
    saving: "17.400 kr./år",
    quote: "De stillede spørgsmål vores gamle mægler aldrig stillede.",
  },
  {
    name: "Søgaard Landbrug I/S",
    segment: "Landbrug",
    challenge: "Bygningssummer ikke opdateret efter ny stald, og maskinpark spredt over to selskaber.",
    solution: "Samlet landbrugspolice med korrekt indeksering og miljøansvar.",
    saving: "62.800 kr./år",
    quote: "Uvildig gennemgang gav både tryghed og en stor besparelse.",
  },
  {
    name: "Lyngby Ejendomme A/S",
    segment: "Ejendom · 34 ejendomme",
    challenge: "34 selvstændige bygningspolicer med forskellige selvrisici og fornyelsesdatoer.",
    solution: "Én porteføljeaftale med fælles fornyelse og forhandlet selvrisikostruktur.",
    saving: "214.000 kr./år",
    quote: "Administrationen alene var pengene værd. Besparelsen var bonus.",
  },
  {
    name: "Mette, selvstændig konsulent",
    segment: "Selvstændig",
    challenge: "Ingen rådgiveransvars- eller cyberdækning trods arbejde med kundedata.",
    solution: "Professionelt ansvar + cyber til lavere pris end den gamle erhvervspakke.",
    saving: "6.100 kr./år",
    quote: "Jeg sov bedre samme aften. Og det kostede mig ikke en krone at få tjekket.",
  },
];

/* ------------------------------------------------------------------ */
/* Savings calculator (front page, #beregner)                          */
/* ------------------------------------------------------------------ */

export const calculatorCopy = {
  stepLabel: (n: number) => `Trin ${n} af 3`,
  duration: "Tager ca. 2 minutter",
  step1: {
    heading: "Er du privat eller erhverv?",
    lead: "Så tilpasser vi spørgsmålene til din situation.",
    privat: "Bil, hus, indbo, ulykke, rejse og familie",
    erhverv: "SMV, selvstændig, landbrug, ejendom og transport",
  },
  step2: { heading: "Hvilke forsikringer har du i dag?", lead: "Vælg alle der gælder." },
  step3: {
    heading: "Sidste detaljer",
    lead: "Jo mere præcist, jo bedre bliver estimatet.",
    revenue: "Omsætning (mio. kr.)",
    employees: "Antal ansatte",
    provider: "Nuværende selskab (valgfri)",
    providerPlaceholder: "F.eks. Tryg, Topdanmark, Alm. Brand",
  },
  back: "Tilbage",
  next: "Videre",
  finish: "Se min besparelse",
  result: {
    badge: "Dit estimat er klar",
    before: "Du kan muligvis spare mellem",
    after: "om året",
    basis: (segment: "privat" | "erhverv") =>
      `Estimatet er baseret på gennemsnitlige besparelser for ${segment === "privat" ? "private husstande" : "danske virksomheder"} med samme profil som dig. Den præcise besparelse finder vi i den gratis gennemgang.`,
    points: [
      "· Gennemgangen er gratis og uforpligtende",
      "· Vi opsiger og flytter for dig, hvis du skifter",
      "· Du beholder mindst samme dækning – oftest bedre",
    ],
    edit: "Ret mine svar",
    formHeading: "Få din præcise besparelse",
    formCta: "Send og få min besparelse",
  },
  /** Base yearly premiums the original's estimate is built on. */
  products: {
    privat: [
      { id: "bil", label: "Bil", base: 6200 },
      { id: "hus", label: "Hus", base: 7400 },
      { id: "indbo", label: "Indbo", base: 3200 },
      { id: "ulykke", label: "Ulykke", base: 1900 },
      { id: "rejse", label: "Rejse", base: 1200 },
      { id: "boern", label: "Børn", base: 1500 },
    ],
    erhverv: [
      { id: "ansvar", label: "Erhvervsansvar", base: 9000 },
      { id: "arbejdsskade", label: "Arbejdsskade", base: 12000 },
      { id: "bygning", label: "Bygning/løsøre", base: 18000 },
      { id: "driftstab", label: "Driftstab", base: 14000 },
      { id: "flaade", label: "Biler/flåde", base: 22000 },
      { id: "cyber", label: "Cyber", base: 8000 },
    ],
  },
};

/**
 * The original's estimate: 9–27 % of the selected base premiums, scaled up
 * for larger businesses or more policies, rounded to hundreds.
 */
export function estimateSavings(
  segment: "privat" | "erhverv",
  selected: string[],
  revenueMio: number,
  employees: number,
) {
  const list = calculatorCopy.products[segment];
  const sum = list.filter((p) => selected.includes(p.id)).reduce((a, p) => a + p.base, 0);
  const factor =
    segment === "erhverv"
      ? 1 + Math.min(revenueMio / 20, 4) + Math.min(employees / 40, 2)
      : 1 + Math.min(selected.length / 8, 0.5);
  return {
    low: Math.round((sum * 0.09 * factor) / 100) * 100,
    high: Math.round((sum * 0.27 * factor) / 100) * 100,
  };
}

/* ------------------------------------------------------------------ */
/* /privat (the original /privatforsikringer)                          */
/* ------------------------------------------------------------------ */

export const privatCopy = {
  meta: {
    title: "Privatforsikringer | Bilforsikring, indbo og hus – gratis tjek",
    description:
      "Gratis forsikringstjek af dine privatforsikringer: bilforsikring, indboforsikring, husforsikring, rejse, ulykke og børn. Sammenlign og spar op til 35 %.",
  },
  eyebrow: "Privat",
  // First screen approved 2026-11-30 (replaces the original's headline and lead).
  headline: "Hvad betaler du for dine forsikringer – og hvordan er du dækket?",
  lead: "Måske er du flyttet, har købt bil eller har fået børn, siden du sidst så på dine forsikringer. En rådgiver gennemgår dem med dig og ser efter huller, overlap og muligheder for at spare. Du bestemmer selv, om du vil ændre noget.",
  primary: "Start forsikringstjek",
  /** Under the main button. No time estimate until it rests on real completions. */
  primaryNote: "Svar på spørgsmål om dine forsikringer. Derefter ringer en rådgiver dig op.",
  secondary: "Beregn min besparelse",
  products: [
    {
      title: "Bilforsikring",
      desc: "Kasko, ansvar og selvrisiko gennemgået — vi finder den rigtige dækning til din bil og kørselsmønster.",
      saving: "Typisk besparelse: 1.200–4.800 kr./år",
    },
    {
      title: "Indboforsikring",
      desc: "Er din sum korrekt? Vi tjekker dækning af cykler, elektronik, smykker og ansvar.",
      saving: "Typisk besparelse: 700–2.400 kr./år",
    },
    {
      title: "Husforsikring",
      desc: "Skjulte rør, svamp, insekt og udvidet rørskade — de detaljer der koster dyrt ved skade.",
      saving: "Typisk besparelse: 1.500–5.200 kr./år",
    },
    {
      title: "Rejseforsikring",
      desc: "Verden eller Europa, afbestilling og sygdom — uden at betale for dobbeltdækning.",
      saving: "Typisk besparelse: 400–1.600 kr./år",
    },
    {
      title: "Ulykkesforsikring",
      desc: "Rigtig sum, tandskade og fritidsulykke — så familien er dækket hvis uheldet sker.",
      saving: "Typisk besparelse: 500–1.900 kr./år",
    },
    {
      title: "Sundhedsforsikring",
      desc: "Hurtig behandling, psykolog og fysioterapi — privat eller via arbejdsgiver.",
      saving: "Typisk besparelse: 600–2.100 kr./år",
    },
    {
      title: "Børneforsikring",
      desc: "Kritisk sygdom og invaliditet for børn — ofte overset og ofte for dyr.",
      saving: "Typisk besparelse: 400–1.300 kr./år",
    },
    {
      title: "Hundeforsikring",
      desc: "Syge- og ansvarsdækning tilpasset race, alder og selvrisiko.",
      saving: "Typisk besparelse: 500–2.000 kr./år",
    },
    {
      title: "Katteforsikring",
      desc: "Sygdom, operation og medicin — uden unødvendige tillæg.",
      saving: "Typisk besparelse: 300–1.400 kr./år",
    },
  ],
  cardCta: "Få den tjekket gratis",
  holes: {
    heading: "De fem huller vi oftest finder",
    items: [
      "Indbosum sat for lavt efter renovering eller nyt køkken",
      "Dobbeltdækning på ulykke via både privat police og pension",
      "Manglende udvidet rørskade på huset",
      "Kasko på en bil hvor det ikke længere kan betale sig",
      "Cykler og elektronik uden for særskilt sum",
    ],
    cta: "Start forsikringstjek",
  },
  form: { heading: "Få dine privatforsikringer tjekket" },
  band: { title: "Se hvad du kan spare på dine privatforsikringer" },
};

/* ------------------------------------------------------------------ */
/* /erhverv (the original /erhvervsforsikringer)                       */
/* ------------------------------------------------------------------ */

export const erhvervCopy = {
  meta: {
    title: "Erhvervsforsikring | Gratis risikogennemgang for SMV'er",
    description:
      "Erhvervsforsikring til SMV'er, håndværkere, transport, landbrug, produktion og ejendomsselskaber. Gratis risikogennemgang – typisk 8-35 % besparelse.",
  },
  eyebrow: "Erhverv",
  // First screen approved 2026-11-30 (replaces the original's headline and lead).
  headline: "Passer jeres forsikringer stadig til det arbejde, I laver i dag?",
  lead: "Har I fået flere ansatte, købt nyt udstyr eller taget nye opgaver ind? En rådgiver gennemgår jeres forsikringer med jer og viser, hvor I eventuelt mangler dækning, og om der er penge at spare.",
  primary: "Start forsikringstjek",
  /** Under the main button. No time estimate until it rests on real completions. */
  primaryNote: "Svar på spørgsmål om virksomheden. Derefter ringer en rådgiver jer op.",
  secondary: "Bliv ringet op",
  industries: {
    heading: "Brancher vi rådgiver",
    lead: "Hver branche har sine egne risici – og sine egne klassiske fejl i policerne.",
    cardCta: "Book gennemgang",
    items: [
      {
        title: "Restaurant & café",
        risks: "Brand i køkken, driftstab ved lukning, produktansvar og personskader blandt personale.",
        mistakes: "For lav driftstabsdækning og manglende dækning ved strømsvigt/køleskade.",
        saving: "Typisk besparelse: 12.000–48.000 kr./år",
      },
      {
        title: "Bygge & håndværk",
        risks: "Arbejdsulykker, entrepriseskader, transport af værktøj og ansvar over for bygherre.",
        mistakes: "Manglende entrepriseforsikring og undervurderet værktøjssum i bilen.",
        saving: "Typisk besparelse: 15.000–60.000 kr./år",
      },
      {
        title: "Transport & logistik",
        risks: "Vareansvar (CMR), flådeskader, forsinkelser og førerulykker.",
        mistakes: "Individuelle bilpolicer i stedet for en samlet flådeaftale.",
        saving: "Typisk besparelse: 25.000–120.000 kr./år",
      },
      {
        title: "Lager & engros",
        risks: "Brand og vandskade på varelager, indbrud samt driftstab.",
        mistakes: "Varelagersum sat efter indkøbspris fra sidste år.",
        saving: "Typisk besparelse: 18.000–70.000 kr./år",
      },
      {
        title: "Kontor & service",
        risks: "Professionelt ansvar, cyberangreb, databrud og nøglepersonsfravær.",
        mistakes: "Ingen cyberdækning og for lav rådgiveransvarssum.",
        saving: "Typisk besparelse: 8.000–35.000 kr./år",
      },
      {
        title: "IT & tech",
        risks: "Fejl i leverance, driftstab hos kunder, cyber og immaterielle krav.",
        mistakes: "Standardansvarspolice der ikke dækker software- og rådgivningsfejl.",
        saving: "Typisk besparelse: 10.000–55.000 kr./år",
      },
      {
        title: "Produktion",
        risks: "Maskinhavari, driftstab, produktansvar og tilbagekaldelse.",
        mistakes: "Maskinkasko uden driftstab — nedetiden koster mere end maskinen.",
        saving: "Typisk besparelse: 30.000–180.000 kr./år",
      },
      {
        title: "Landbrug",
        risks: "Brand i driftsbygninger, besætningstab, maskiner og miljøansvar.",
        mistakes: "Bygningssummer der ikke er indeksreguleret efter ombygning.",
        saving: "Typisk besparelse: 20.000–95.000 kr./år",
      },
      {
        title: "Ejendomsselskaber",
        risks: "Bygningsskade, lejetab, skjulte rør og bestyrelsesansvar.",
        mistakes: "Én police pr. ejendom i stedet for en samlet portefølje­aftale.",
        saving: "Typisk besparelse: 35.000–250.000 kr./år",
      },
    ],
  },
  method: {
    heading: "Sådan arbejder vi med erhverv",
    steps: [
      "Risikokortlægning: vi gennemgår drift, aktiver, ansatte og kontrakter.",
      "Policeanalyse: dækning, summer, undtagelser og selvrisici holdes op mod risikoen.",
      "Markedsforhandling: vi indhenter og forhandler tilbud på tværs af selskaberne.",
      "Implementering: vi opsiger, flytter og sikrer, at der ikke opstår huller i dækningen.",
      "Årlig opfølgning: programmet justeres, når virksomheden ændrer sig.",
    ],
    cta: "Start forsikringstjek",
  },
  form: { heading: "Få en erhvervsgennemgang", cta: "Kontakt mig om erhverv" },
  band: {
    title: "Hvad koster det at vente et år mere?",
    subtitle: "Gennemsnitlig erhvervsbesparelse er 8-35 % af præmien. Gennemgangen er gratis.",
  },
};
