/**
 * The copy for the front page and the two segment landing pages, in one place.
 *
 * Each page tells one story in three movements — an opening question the
 * reader already has, one recognisable situation, and what we offer next.
 * The reasoning, the rejected headlines and the rules for what we may promise
 * live in docs/copy/arbejdsudkast.md.
 *
 * ⚠️ Every amount here is an invented example and every component that shows
 * one renders a visible "Eksempel" label. No customer, saving or response
 * time is stated, because none is documented (see src/config/site.ts).
 */

export type SlipRow = { label: string; value: string; marked?: boolean };

export type Slip = {
  title: string;
  rows: SlipRow[];
  /** One line under the slip, tied to the marked row. */
  note?: string;
};

export type Question = { question: string; why: string };

export type LandingCopy = {
  meta: { title: string; description: string };
  /** The opening question, and the same moment shown as a slip. */
  hook: { headline: string; lead: string; slip: Slip };
  story: {
    heading: string;
    paragraphs: string[];
    slip: Slip;
    /** The point the reader takes away, set large after the slip. */
    insight: string;
    questionsHeading: string;
    questions: Question[];
    /** Optional sentence that widens the example to the whole audience. */
    reach?: string;
  };
  offer: {
    heading: string;
    body: string;
    /** What happens after the click, in order. */
    steps: string[];
    cta: { label: string; href: string };
    footnote: string;
    offerReview: { lead: string; label: string };
  };
};

/* ------------------------------------------------------------------ */
/* Front page                                                          */
/* ------------------------------------------------------------------ */

export type FrontVariant = "a" | "b";

/**
 * The A/B test on the front page is now the headline itself. Everything else
 * on "/" and "/forside-b" is identical.
 */
export const frontHooks: Record<FrontVariant, string> = {
  a: "Du kender prisen på dine forsikringer. Kender du regningen, når noget sker?",
  b: "Hvad betaler du for – og hvad står du selv med?",
};

export const frontCopy = {
  meta: {
    title: "Forsikringxperten — hvad betaler du, og hvad står du selv med?",
    description:
      "Vi gennemgår dine forsikringer og finder ud af to ting: om du kan betale mindre, og om der er huller i dækningen. For privatpersoner og virksomheder.",
  },
  slip: {
    title: "Din forsikring",
    rows: [
      { label: "Det, du betaler hvert år", value: "9.840 kr." },
      { label: "Det, du selv betaler pr. skade", value: "8.000 kr.", marked: true },
    ],
  } satisfies Slip,
  story: [
    "Prisen ser du, hver gang forsikringen bliver trukket. Det, du selv skal betale, ser du først den dag, noget går galt.",
    "Vi gennemgår dine forsikringer og finder ud af to ting: om du kan betale mindre, og om der er huller i dækningen.",
  ],
  choiceHeading: "Hvad skal vi se på?",
  entries: [
    {
      key: "privat" as const,
      label: "Privat",
      detail: "Bil, bolig, indbo og familie",
      href: "/privat",
    },
    {
      key: "erhverv" as const,
      label: "Erhverv",
      detail: "Firmaets forsikringer og et modbud",
      href: "/erhverv",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* /privat                                                             */
/* ------------------------------------------------------------------ */

export const privatCopy: LandingCopy = {
  meta: {
    title: "Få gennemgået dine private forsikringer",
    description:
      "Forsikringen er trukket — men ved du, hvad du fik for pengene? Vi gennemgår bil, bolig, indbo, ulykke og rejse for mulige besparelser og huller i dækningen.",
  },
  hook: {
    headline: "Forsikringen er lige trukket. Ved du, hvad du fik for pengene?",
    lead: "Prisen står på kontoudtoget. Om dækningen passer til dit liv i dag, står i en police, du sandsynligvis ikke har læst.",
    slip: {
      title: "Kontoudtog, december",
      rows: [
        { label: "Dagligvarer", value: "−642,50 kr." },
        { label: "El og varme", value: "−1.210,00 kr." },
        { label: "Forsikring", value: "−820,00 kr.", marked: true },
      ],
    },
  },
  story: {
    heading: "Da I flyttede sammen, flyttede forsikringerne med",
    paragraphs: [
      "I havde begge en indboforsikring, og I blev begge ved med at betale. Den ene bliver trukket i januar, den anden i august, så det er let at overse. Men to indboforsikringer på samme adresse betyder, at I betaler to gange for den samme sofa.",
      "Og så er der en detalje, som betyder mere end prisen.",
    ],
    slip: {
      title: "Indboforsikring",
      rows: [
        { label: "Tegnet", value: "2019" },
        { label: "Forsikringssum", value: "300.000 kr.", marked: true },
      ],
      note: "Sat, da du boede alene i to værelser.",
    },
    insight:
      "Forsikringssummen er det højeste beløb, I kan få udbetalt. Brænder jeres hjem i dag, er det den gamle toværelses, der er forsikret – ikke det, I ejer nu.",
    questionsHeading: "Det ville en rådgiver spørge jer om",
    questions: [
      {
        question: "Har I to indboforsikringer på samme adresse?",
        why: "Så kan den ene måske opsiges, og pengene kan gå til en dækning, der passer.",
      },
      {
        question: "Hvornår blev forsikringssummen sidst sat op?",
        why: "Den skal passe til det, I ejer i dag. Ellers står I selv med forskellen.",
      },
      {
        question: "Hvilken selvrisiko har I valgt?",
        why: "En lav pris med høj selvrisiko er kun en besparelse, så længe der ikke sker noget.",
      },
    ],
  },
  offer: {
    heading: "Få de spørgsmål stillet til dine egne forsikringer",
    body: "Vi gennemgår de forsikringer, du har i dag – bil, bolig, indbo, ulykke og rejse – og ser efter to ting: om du kan betale mindre for det samme, og om der er huller i dækningen, du bør kende.",
    steps: [
      "Du svarer på et par korte spørgsmål om, hvilke forsikringer du har.",
      "En rådgiver kontakter dig, som du selv vælger: et opkald, en tid i kalenderen eller en e-mail.",
      "Du får at vide, hvad vi fandt, og bestemmer selv, om du vil ændre noget.",
    ],
    cta: { label: "Få gennemgået mine forsikringer", href: "/forsikringstjek?type=privat" },
    footnote: "Vi spørger ikke om CPR-nummer, helbred eller betalingsoplysninger.",
    offerReview: {
      lead: "Har du fået et tilbud fra et andet selskab?",
      label: "Få det set efter, før du siger ja",
    },
  },
};

/* ------------------------------------------------------------------ */
/* /erhverv                                                            */
/* ------------------------------------------------------------------ */

export const erhvervCopy: LandingCopy = {
  meta: {
    title: "Få et modbud på firmaets forsikringer",
    description:
      "Du indhenter tilbud på biler og materialer. Vi gennemgår firmaets forsikringer og giver dig et modbud, du kan lægge ved siden af din nuværende aftale.",
  },
  hook: {
    headline:
      "Du får tre tilbud på en ny varevogn. Hvornår fik firmaets forsikringer sidst et modbud?",
    lead: "Vi gennemgår firmaets aftaler og giver dig et modbud, du kan lægge ved siden af det, du betaler i dag.",
    slip: {
      title: "Tilbud indhentet i år",
      rows: [
        { label: "Ny varevogn", value: "3 tilbud" },
        { label: "Materialer til næste sag", value: "2 tilbud" },
        { label: "Firmaets forsikringer", value: "Ingen", marked: true },
      ],
    },
  },
  story: {
    heading: "Firmaet i dag er ikke det firma, der står i aftalen",
    paragraphs: [
      "Tag en tømrer med tre svende. Da forsikringen blev tegnet, var der én varevogn og ét sæt maskiner. I dag er der to biler, og i hver af dem ligger der værktøj for langt mere end dengang. Aftalen er den samme.",
    ],
    slip: {
      title: "Erhvervsforsikring",
      rows: [
        { label: "Værktøj i bil, højst pr. bil", value: "25.000 kr.", marked: true },
        { label: "I bilen i dag", value: "ca. 80.000 kr." },
      ],
      note: "Grænsen er fra dengang, der var én bil.",
    },
    insight:
      "Bliver bilen brudt op en nat, betaler forsikringen 25.000 kr. Resten betaler firmaet.",
    questionsHeading: "Det ville vi spørge dig om",
    questions: [
      {
        question: "Hvad ligger der af værktøj i bilerne i dag?",
        why: "Grænsen pr. bil skal passe til det, der faktisk ligger der.",
      },
      {
        question: "Hvor holder bilerne om natten?",
        why: "Nogle aftaler dækker kun tyveri fra bil om natten, hvis den står i en låst garage.",
      },
      {
        question: "Laver I andre opgaver end for tre år siden?",
        why: "Ansvarsforsikringen gælder det arbejde, I oplyste dengang. Nye opgaver skal med.",
      },
    ],
    reach:
      "Det samme gælder frisøren med en ny salon, vognmanden med en ekstra lastbil og konsulenten, der lige har ansat de første to. Aftalen blev lavet til det firma, I var dengang.",
  },
  offer: {
    heading: "Få et modbud, du kan sammenligne linje for linje",
    body: "Vi gennemgår firmaets forsikringer – ansvar, arbejdsskade, biler, bygninger og værktøj – og laver et modbud på de samme områder. Så kan du se pris, dækning og selvrisiko for begge aftaler.",
    steps: [
      "Du fortæller kort om firmaet, og hvilke forsikringer I har i dag.",
      "En rådgiver kontakter dig og spørger ind til det, der har ændret sig.",
      "Du får modbuddet og bestemmer selv, om du vil skifte.",
    ],
    cta: { label: "Få et modbud til mit firma", href: "/forsikringstjek?type=erhverv" },
    footnote: "Vi spørger ikke om CPR-nummer eller betalingsoplysninger.",
    offerReview: {
      lead: "Har du allerede fået et tilbud?",
      label: "Få det set efter, før du skriver under",
    },
  },
};
