/**
 * Copy for the front page and the two segment landing pages.
 *
 * Source: the Lovable version of the site (forsikring-savings-guide.lovable.app),
 * which is the reference for both design and wording. Headlines, phrasing and
 * button texts are kept where they describe what we actually do. Where the
 * reference states something the business has not documented — ratings,
 * customer counts, average savings, savings ranges, named cases, "certificeret",
 * negotiating "på tværs af selskaberne" — the sentence is rewritten in the same
 * rhythm without the claim. docs/copy/arbejdsudkast.md lists every change.
 *
 * "Gratis" follows `reviewIsDocumentedFree` in src/config/site.ts: flip
 * `reviewIsFree.verified` and the Lovable wording ("Book gratis gennemgang",
 * "– gennemgået gratis") appears everywhere at once.
 */
import { reviewIsDocumentedFree } from "@/config/site";
import { primaryCta, segmentCta } from "@/config/cta";

const free = reviewIsDocumentedFree;

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export const ctaLabels = {
  general: primaryCta.label,
  privat: segmentCta.private.label,
  erhverv: segmentCta.business.label,
  check: free ? "Få den tjekket gratis" : "Få den tjekket",
  branch: "Book gennemgang",
} as const;

/** The three short facts under a hero button. All true without documentation. */
export const heroChecks: string[] = free
  ? ["100 % gratis", "Ingen binding", "Tager ca. 2 minutter"]
  : ["Ingen binding", "Tager ca. 2 minutter", "Ingen CPR-nummer"];

/* ------------------------------------------------------------------ */
/* Front page                                                          */
/* ------------------------------------------------------------------ */

export type FrontVariant = "a" | "b";

/**
 * The front-page A/B test is the headline. A is the Lovable headline; B is the
 * other side of the same question.
 */
export const frontHooks: Record<FrontVariant, string> = {
  a: "Betaler du for meget for dine forsikringer?",
  b: "Hvad betaler du for – og hvad står du selv med?",
};

export const frontCopy = {
  meta: {
    title: "Forsikringxperten — betaler du for meget for dine forsikringer?",
    description:
      "Vi gennemgår dine forsikringer og finder huller og dobbeltdækning, der koster dig penge. For privatpersoner og virksomheder.",
  },
  badge: "Forsikringstjek for privat og erhverv",
  lead: "Vi gennemgår dine forsikringer og finder huller og dobbeltdækning, der koster dig penge. Du får et klart svar på, om du betaler for meget – og hvad du selv står med, hvis uheldet er ude.",
  buttons: {
    privat: { label: "Se privatforsikringer", href: "/privat" },
    erhverv: { label: "Se erhvervsforsikringer", href: "/erhverv" },
  },
  /** The card beside the headline: the price that keeps rising, and what we check. */
  card: {
    title: "Din forsikringspris, år for år",
    value: "9.840 kr.",
    valueNote: "i år",
    /** Relative bar heights, oldest first. The last bar is this year. */
    bars: [52, 58, 56, 64, 68, 76, 80, 100],
    tiles: [
      { label: "Pris", detail: "Betaler du for meget?" },
      { label: "Dækning", detail: "Er der huller?" },
      { label: "Selvrisiko", detail: "Hvad står du selv med?" },
    ],
  },
  segments: {
    heading: "Vi rådgiver privat og erhverv",
    lead: "Fra børnefamilien med hus og to biler til produktionsvirksomheden med 80 ansatte.",
    privat: {
      title: "Privat",
      detail: "Familier, bilister, husejere og lejere.",
      items: ["Bil", "Indbo", "Hus", "Rejse", "Ulykke", "Sundhed"],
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
    },
  },
};

/* ------------------------------------------------------------------ */
/* /privat                                                             */
/* ------------------------------------------------------------------ */

export const privatCopy = {
  meta: {
    title: "Privatforsikringer — få dem gennemgået",
    description:
      "Vi gennemgår bil, hus, indbo, rejse, ulykke og sundhed og finder ud af, om du kan spare – og om der er huller i dækningen.",
  },
  // Hook
  eyebrow: "Privat",
  headline: free
    ? "Dine privatforsikringer – gennemgået gratis"
    : "Dine privatforsikringer – gennemgået af en rådgiver",
  lead: "Familier, bilister, husejere og lejere: Vi gennemgår policerne og finder ud af, om du kan spare – og om der er huller i dækningen. Målet er bedre dækning, ikke bare en lavere pris.",
  secondary: { label: "Se hvad vi tjekker", href: "#huller" },
  // Story, part 1: what each policy hides
  products: [
    {
      title: "Bilforsikring",
      body: "Kasko, ansvar og selvrisiko gennemgået – vi finder den rigtige dækning til din bil og dit kørselsmønster.",
    },
    {
      title: "Indboforsikring",
      body: "Er din sum korrekt? Vi tjekker dækning af cykler, elektronik, smykker og ansvar.",
    },
    {
      title: "Husforsikring",
      body: "Skjulte rør, svamp, insekt og udvidet rørskade – de detaljer, der koster dyrt ved skade.",
    },
    {
      title: "Rejseforsikring",
      body: "Verden eller Europa, afbestilling og sygdom – uden at betale for dobbeltdækning.",
    },
    {
      title: "Ulykkesforsikring",
      body: "Rigtig sum, tandskade og fritidsulykke – så familien er dækket, hvis uheldet sker.",
    },
    {
      title: "Sundhedsforsikring",
      body: "Hurtig behandling, psykolog og fysioterapi – privat eller via arbejdsgiver.",
    },
  ],
  // Story, part 2: the recognisable holes
  holes: {
    heading: "De fem huller, vi leder efter",
    items: [
      "Indbosum sat for lavt efter renovering eller nyt køkken",
      "Dobbeltdækning på ulykke via både privat police og pension",
      "Manglende udvidet rørskade på huset",
      "Kasko på en bil, hvor det ikke længere kan betale sig",
      "Cykler og elektronik uden for særskilt sum",
    ],
  },
  // Offer
  offer: {
    title: "Få dine privatforsikringer tjekket",
    lead: "Svar på et par korte spørgsmål – så kontakter en rådgiver dig, som du selv vælger: telefon, en tid i kalenderen eller e-mail.",
    steps: [
      "Du fortæller, hvilke forsikringer du har",
      "En rådgiver gennemgår dækning, selvrisiko og pris",
      "Du får et klart svar og bestemmer selv resten",
    ],
    footnote: "Ingen binding · Ingen CPR-nummer",
  },
  band: {
    heading: "Se hvad du kan spare på dine privatforsikringer",
    lead: free
      ? "Gratis gennemgang. Ingen binding. Tager ca. 2 minutter at komme i gang."
      : "Ingen binding. Tager ca. 2 minutter at komme i gang.",
  },
};

/* ------------------------------------------------------------------ */
/* /erhverv                                                            */
/* ------------------------------------------------------------------ */

export const erhvervCopy = {
  meta: {
    title: "Erhvervsforsikringer — få et modbud",
    description:
      "Er virksomheden både overforsikret og underdækket? Vi kortlægger jeres risici, gennemgår policerne og giver dig et modbud, du kan sammenligne med det, I har i dag.",
  },
  // Hook
  eyebrow: "Erhverv",
  headline: "Er virksomheden både overforsikret og underdækket?",
  lead: `Det sker let, når aftalerne er tegnet over flere år. Vi kortlægger jeres reelle risici, holder policerne op mod dem og giver dig et modbud, du kan sammenligne med det, I har i dag.${free ? " Gratis og uforpligtende." : ""}`,
  secondary: { label: "Se din branche", href: "#brancher" },
  // Story: the classic mistakes, by industry
  industries: {
    heading: "Brancher vi rådgiver",
    lead: "Hver branche har sine egne risici – og sine egne klassiske fejl i policerne.",
    items: [
      {
        title: "Restaurant & café",
        risks: "Brand i køkken, driftstab ved lukning, produktansvar og personskader blandt personale.",
        mistakes: "For lav driftstabsdækning og manglende dækning ved strømsvigt og køleskade.",
      },
      {
        title: "Bygge & håndværk",
        risks: "Arbejdsulykker, entrepriseskader, transport af værktøj og ansvar over for bygherre.",
        mistakes: "Manglende entrepriseforsikring og undervurderet værktøjssum i bilen.",
      },
      {
        title: "Transport & logistik",
        risks: "Vareansvar (CMR), flådeskader, forsinkelser og førerulykker.",
        mistakes: "Individuelle bilpolicer i stedet for en samlet flådeaftale.",
      },
      {
        title: "Lager & engros",
        risks: "Brand og vandskade på varelager, indbrud samt driftstab.",
        mistakes: "Varelagersum sat efter indkøbspris fra sidste år.",
      },
      {
        title: "Kontor & service",
        risks: "Professionelt ansvar, cyberangreb, databrud og nøglepersonsfravær.",
        mistakes: "Ingen cyberdækning og for lav rådgiveransvarssum.",
      },
      {
        title: "IT & tech",
        risks: "Fejl i leverance, driftstab hos kunder, cyber og immaterielle krav.",
        mistakes: "Standardansvarspolice, der ikke dækker software- og rådgivningsfejl.",
      },
    ],
  },
  // Offer
  method: {
    heading: "Sådan arbejder vi med erhverv",
    steps: [
      "Risikokortlægning: vi gennemgår drift, aktiver, ansatte og kontrakter.",
      "Policeanalyse: dækning, summer, undtagelser og selvrisici holdes op mod risikoen.",
      "Modbud: du får et modbud, du kan lægge ved siden af jeres nuværende aftale – og bestemmer selv, om I vil skifte.",
    ],
  },
  offer: {
    title: "Få en erhvervsgennemgang",
    lead: "Svar på et par korte spørgsmål om virksomheden – så kontakter en rådgiver dig og spørger ind til det, der har ændret sig.",
    steps: [
      "Du fortæller kort om virksomheden",
      "En rådgiver gennemgår jeres aftaler",
      "Du får et modbud at sammenligne med",
    ],
    footnote: "Ingen binding · Ingen CPR-nummer",
  },
  band: {
    heading: "Hvad koster det at vente et år mere?",
    lead: `Jo længere aftalerne har stået, jo større er risikoen for, at de ikke passer til virksomheden i dag.${free ? " Gennemgangen er gratis." : ""}`,
  },
};
