import type { PolicyLine } from "@/components/marketing/PolicyExcerpt";

/**
 * Illustrative policy fragments used by the signature device.
 *
 * ⚠️ These are written examples, not extracts from any customer's policy, and
 * every component that renders them shows a visible "Eksempel" badge. Clause
 * numbers follow the shape a Danish policy normally uses so the fragment is
 * recognisable; the wording is ours.
 *
 * Keeping them here rather than inline means there is one place to check when
 * someone asks "where do these numbers come from".
 */

/**
 * The two advisor notes under test on the front page.
 *
 * A is the question that makes the amount personal. B states the arithmetic
 * of a claim instead, so the reader can see what the 8.000 kr. actually costs
 * them. Everything else on the screen — headline, excerpt, buttons — is
 * identical, so the comparison measures the note and nothing else.
 */
export type HeroVariant = "a" | "b";

export const heroNotes: Record<HeroVariant, { heading: string; body: string }> = {
  a: {
    heading: "Kan du betale 8.000 kr. i morgen?",
    body: "Hvis ikke, er forsikringen billig det forkerte sted.",
  },
  b: {
    heading: "En dækket skade koster 20.000 kr.",
    body: "I dette eksempel betaler du selv 8.000 kr.",
  },
};

export const heroExcerpt: {
  title: string;
  lines: PolicyLine[];
  note: { heading: string; body: string };
} = {
  title: "Indboforsikring, side 7",
  lines: [
    { ref: "4.2", text: "Dækningen omfatter indbo i helårsboligen…", contextOnly: true },
    { ref: "4.3", text: "Undtaget er skade forvoldt ved grov…", contextOnly: true },
    { ref: "4.4", text: "Selvrisiko pr. skade: 8.000 kr.", marked: true },
    { ref: "4.5", text: "Ved flere skader inden for 12 mdr…", contextOnly: true },
  ],
  note: heroNotes.a,
};

/**
 * The business door in the hero. The private door carries `heroExcerpt` and
 * the A/B note; this one is fixed in both versions, so the test still
 * measures the private note and nothing else.
 *
 * Product liability is chosen because it is the clause a tradesperson most
 * often assumes they have: they fit windows, kitchens and doors they did not
 * make, and a fault in one of them can damage a customer's home.
 */
export const businessDoorExcerpt: {
  title: string;
  lines: PolicyLine[];
  note: { heading: string; body: string };
} = {
  title: "Erhvervsansvar, side 3",
  lines: [
    { ref: "3.0", text: "Forsikringen dækker sikredes erstatningsansvar…", contextOnly: true },
    { ref: "3.1", text: "Skade på ting under bearbejdelse er undtaget…", contextOnly: true },
    { ref: "3.2", text: "Produktansvar: ikke omfattet", marked: true },
    { ref: "3.3", text: "Ved skade i udlandet gælder i stedet…", contextOnly: true },
  ],
  note: {
    heading: "Monterer I vinduer, døre eller køkkener?",
    body: "Gør en fejl i dem skade hos kunden, dækker denne aftale ikke.",
  },
};

/**
 * The comparison used in the "same kind of agreement, one line apart"
 * section. Same clauses, two agreements, one difference that matters — this is
 * what an advisor does, shown rather than described.
 *
 * One example per audience; the section lets the visitor switch between them
 * and carries that choice into its button.
 */
export type CompareRow = { ref: string; label: string; a: string; b: string; differs?: boolean };

export const compareExamples: Record<
  "erhverv" | "privat",
  { title: string; rows: CompareRow[]; meaning: string }
> = {
  erhverv: {
    title: "Erhvervsansvar",
    rows: [
      { ref: "2.1", label: "Dækningssum pr. år", a: "10\u00a0mio.\u00a0kr.", b: "10\u00a0mio.\u00a0kr." },
      { ref: "2.4", label: "Arbejde på fast ejendom", a: "Omfattet", b: "Omfattet" },
      { ref: "3.2", label: "Produktansvar", a: "Ikke omfattet", b: "Omfattet, 5\u00a0mio.\u00a0kr.", differs: true },
    ],
    meaning:
      "Leverer virksomheden noget, der senere gør skade, står aftale A ikke for kravet. Forskellen står i én linje — og den er sjældent med, når man kun sammenligner pris.",
  },
  privat: {
    title: "Indboforsikring",
    rows: [
      { ref: "4.1", label: "Forsikringssum", a: "750.000\u00a0kr.", b: "750.000\u00a0kr." },
      { ref: "4.4", label: "Selvrisiko pr. skade", a: "3.000\u00a0kr.", b: "3.000\u00a0kr." },
      { ref: "7.1", label: "Pludselig skade, fx tabt telefon", a: "Ikke omfattet", b: "Omfattet", differs: true },
    ],
    meaning:
      "Taber du telefonen eller vælter rødvinen ud over sofaen, betaler du selv med aftale A. To aftaler med samme sum og samme selvrisiko kan dække vidt forskelligt.",
  },
};
