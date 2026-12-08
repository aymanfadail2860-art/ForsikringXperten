/**
 * Copy for /, /privat and /erhverv, rewritten 2026-12-08 around the pristjek
 * (owner's brief: the calculator is the page's red thread; Hook → Story →
 * Offer; only claims we can stand behind).
 *
 * Each page had two hero directions. The chosen one is used; the other is
 * kept here as the documented alternative (and the front page's B runs on
 * /forside-b).
 */
import type { FaqItem } from "@/components/pristjek/Faq";

export const heroDirections = {
  forside: {
    chosen: "A",
    A: "Hvad koster dine forsikringer om året?",
    B: "Passer dine forsikringer stadig – og betaler du den rigtige pris?",
    why: "A gør overskriften til første skridt: spørgsmålet besvares med det samme i pristjekket ved siden af, og det samme prisløfte bærer annoncerne.",
  },
  privat: {
    chosen: "B",
    A: "Hvad betaler du for dine forsikringer om året?",
    B: "Hvad betaler du for dine forsikringer – og hvordan er du dækket?",
    why: "B rummer begge værdier – pris og dækning – og er allerede godkendt. Prisen står først, så den passer til pristjekket.",
  },
  erhverv: {
    chosen: "B",
    A: "Hvad betaler virksomheden for sine forsikringer om året?",
    B: "Passer jeres forsikringer stadig til det arbejde, I laver i dag?",
    why: "En ejerleder genkender en ændret drift hurtigere end en præmie. Prisen kommer straks efter i historien og i pristjekket.",
  },
};

export const forsideCopy = {
  meta: {
    title: "Tjek dine forsikringer: årspris, selvrisiko og dækning | ForsikringsXperten",
    description:
      "Skriv, hvad du betaler, og se din samlede årspris med det samme. En rådgiver kan derefter gennemgå pris, selvrisiko og dækning med dig – privat eller for virksomheden.",
  },
  headline: { a: heroDirections.forside.A, b: heroDirections.forside.B },
  story:
    "Du kender måske beløbet, der trækkes hver måned – men har du set, hvad det bliver til på et år? Skriv dine beløb, så regner vi årsprisen ud med det samme. Vil du vide, om du kan få den dækning, du har brug for, til en lavere pris, gennemgår en rådgiver pris, selvrisiko og dækning med dig.",
  steps: [
    { title: "Se din årspris", text: "Skriv beløbene – eller spring over, hvis du ikke kender dem." },
    { title: "En rådgiver ringer", text: "Vi gennemgår pris, selvrisiko og dækning med dig." },
    { title: "Du bestemmer", text: "Du vælger selv, om du vil ændre noget." },
  ],
  reassurance: ["Ingen binding", "Dine tal bliver hos dig, til du beder os ringe"],
  callbackLink: "Vil du hellere bare ringes op?",
  segments: {
    heading: "Privat eller virksomhed?",
    privat: {
      title: "For dig og din familie",
      text: "Bil, hus, indbo, ulykke og rejse – vi ser på, hvad det samlet koster, og om dækningen passer til dit liv i dag.",
      link: "Se, hvordan vi gennemgår privatforsikringer",
    },
    erhverv: {
      title: "For virksomheder",
      text: "Ansvar, arbejdsskade, firmabiler og bygninger – holdt op mod det arbejde, I laver i dag.",
      link: "Se, hvordan vi gennemgår erhvervsforsikringer",
    },
  },
  callback: {
    heading: "Vil du hellere bare ringes op?",
    lead: "Skriv dit nummer, så ringer en rådgiver og gennemgår dine forsikringer med dig – også uden beløb.",
  },
  band: { title: "Start med din årspris", text: "Skriv dine beløb, og se tallet med det samme. Bagefter kan du bede en rådgiver gennemgå det." },
};

export const privatSideCopy = {
  meta: {
    title: "Privatforsikringer: tjek pris, selvrisiko og dækning | ForsikringsXperten",
    description:
      "Hvad betaler du for bil, hus, indbo og ulykke om året? Se din samlede årspris med det samme, og få en rådgiver til at gennemgå pris, selvrisiko og dækning med dig.",
  },
  eyebrow: "Privat",
  headline: heroDirections.privat.B,
  story:
    "Måske er du flyttet, har købt bil eller har fået børn, siden du sidst så på dine forsikringer. Skriv, hvad du betaler, og se årsprisen med det samme. En rådgiver kan derefter gennemgå pris, selvrisiko og dækning med dig og se efter huller og overlap. Du bestemmer selv, om du vil ændre noget.",
  car: {
    eyebrow: "Bilforsikring",
    headline: "Hvad betaler du for din bilforsikring om året?",
    story:
      "Prisen hænger sammen med din selvrisiko og de dækninger, du har valgt – fx kasko og vejhjælp. Skriv beløbet fra din opkrævning, så ser du årsprisen med det samme. En rådgiver kan derefter gennemgå pris, selvrisiko og dækning med dig og undersøge, om du kan få den dækning, du har brug for, til en lavere pris.",
  },
  steps: forsideCopy.steps,
  reassurance: forsideCopy.reassurance,
  example: {
    heading: "Den billigste pris er ikke altid den billigste aftale",
    lead: "To bilforsikringer til samme bil. Den ene er 1.200 kr. billigere om året – men selvrisikoen er 4.000 kr. højere.",
    subject: "samme bil",
    a: { name: "Aftale A", yearly: 9_600, excess: 2_000 },
    b: { name: "Aftale B", yearly: 8_400, excess: 6_000 },
    claim: 10_000,
    takeaway: "Derfor ser rådgiveren altid på pris og selvrisiko sammen – og på, hvad der passer til din hverdag.",
  },
  checks: {
    heading: "Fem ting, rådgiveren tjekker i dine policer",
    items: [
      "Om indbosummen passer, efter du har renoveret eller fået nyt køkken.",
      "Om du har ulykkesdækning to steder – både privat og via jobbet eller pensionen.",
      "Om huset har dækning for udvidet rørskade.",
      "Om kasko stadig kan betale sig på en ældre bil.",
      "Om cykler og elektronik har den sum, de skal have.",
    ],
  },
  products: {
    heading: "Det gennemgår vi",
    items: [
      { slug: "bilforsikring", name: "Bilforsikring", text: "Kasko, ansvar og selvrisiko holdt op mod din bil og din kørsel." },
      { slug: "husforsikring", name: "Husforsikring", text: "Rørskade, svamp og insekt – de detaljer, der koster ved en skade." },
      { slug: "indboforsikring", name: "Indboforsikring", text: "Om summen passer, og om cykler, elektronik og smykker er med." },
      { slug: "ulykkesforsikring", name: "Ulykkesforsikring", text: "Rigtig sum og dækning i fritiden – uden at betale to gange." },
      { slug: "rejseforsikring", name: "Rejseforsikring", text: "Afbestilling og sygdom – uden dobbeltdækning med andre kort." },
      { slug: "sundhedsforsikring", name: "Sundhedsforsikring", text: "Privat eller via arbejdsgiver – og hvad den faktisk dækker." },
    ],
  },
  faqHeading: "Det spørger folk typisk om",
  callback: forsideCopy.callback,
  band: forsideCopy.band,
};

export const erhvervSideCopy = {
  meta: {
    title: "Erhvervsforsikring: passer dækning og pris til driften? | ForsikringsXperten",
    description:
      "Ny medarbejder, solgt maskine eller andet værktøj i varebilen? Se virksomhedens samlede årspris, og få en rådgiver til at gennemgå dækning, selvrisiko og pris med jer.",
  },
  eyebrow: "Erhverv",
  headline: heroDirections.erhverv.B,
  story:
    "Har I fået en ny medarbejder, solgt en maskine eller fået andet værktøj i varebilen, siden aftalen blev lavet? Så betaler I måske for en dækning, der passede bedre til sidste års drift. Skriv, hvad virksomheden betaler, og se årsprisen samlet. En rådgiver gennemgår derefter aftalerne med jer og undersøger, om I kan få den dækning, I har brug for, til en lavere pris.",
  steps: [
    { title: "Se årsprisen", text: "Skriv præmierne – eller spring over, hvis I ikke har dem ved hånden." },
    { title: "En rådgiver ringer", text: "Vi gennemgår dækning, selvrisiko og pris med jer." },
    { title: "I beslutter", text: "I vælger selv, om I vil ændre noget." },
  ],
  reassurance: ["Ingen binding", "Jeres tal bliver hos jer, til I beder os ringe"],
  changes: {
    heading: "Når driften ændrer sig, skal aftalen følge med",
    lead: "Fem ændringer, som ofte ikke når forsikringen – og som både kan give huller og en pris, der ikke passer.",
    items: [
      { title: "En ny medarbejder", text: "Arbejdsskade og ansvar skal passe til, hvor mange I er, og hvad de laver." },
      { title: "En solgt eller købt maskine", text: "Summen for løsøre og maskiner bør følge det udstyr, I faktisk har." },
      { title: "Andet værktøj i varebilen", text: "Værktøjssummen i bilen er ofte sat, da bilen blev forsikret." },
      { title: "Ændret omsætning eller lønsum", text: "Nogle præmier regnes af omsætning eller lønsum – og bør justeres, når de ændrer sig." },
      { title: "Nye typer opgaver", text: "Nye opgaver eller underentrepriser er ikke altid dækket af den ansvarsforsikring, I har." },
    ],
  },
  example: {
    heading: "Lavere præmie, højere regning ved en skade",
    lead: "To forsikringer til samme varebil. Den ene er 2.400 kr. billigere om året – men selvrisikoen er 10.000 kr. højere.",
    subject: "samme varebil",
    a: { name: "Aftale A", yearly: 14_800, excess: 5_000 },
    b: { name: "Aftale B", yearly: 12_400, excess: 15_000 },
    claim: 20_000,
    takeaway: "Derfor ser rådgiveren på præmie, selvrisiko og skadeshistorik samlet – ikke på prisen alene.",
  },
  industries: {
    heading: "Spørgsmål, vi ofte stiller i jeres branche",
    items: [
      { slug: "haandvaerkere", name: "Håndværk og byggeri", q: "Står der mere værktøj i bilerne i dag, end da forsikringen blev tegnet?" },
      { slug: "restauranter", name: "Restaurant og café", q: "Hvis køleanlægget svigter en fredag aften, og I må lukke i en uge – hvem betaler så for varerne og den tabte omsætning?" },
      { slug: "transport", name: "Transport", q: "Har hver bil sin egen police – eller er de samlet i én aftale, der passer til flåden, som den ser ud nu?" },
      { slug: "produktion", name: "Produktion", q: "Hvis jeres vigtigste maskine står stille i to uger – er det kun maskinen, der er dækket, eller også den tabte produktion?" },
      { slug: "butikker", name: "Butik og lager", q: "Er varelageret forsikret til det, det koster at købe ind i dag – også i jeres travleste sæson?" },
      { slug: "kontor", name: "Kontor og rådgivning", q: "Hvis en medarbejder klikker på et falsk link, og systemerne står stille i tre dage – er det så dækket?" },
      { slug: "ejendom", name: "Ejendom", q: "Har hver ejendom sin egen police med egne vilkår og forfaldsdatoer – eller er de samlet?" },
      { slug: "landbrug", name: "Landbrug", q: "Har I bygget om eller til, siden bygningssummerne sidst blev ført ajour?" },
    ],
  },
  method: {
    heading: "Sådan arbejder vi med erhverv",
    steps: [
      "Vi taler sammen: drift, ansatte, udstyr og kontrakter.",
      "Vi holder policerne op mod risikoen: dækning, summer, undtagelser og selvrisiko.",
      "Vi indhenter tilbud, der passer til jeres risici, og gennemgår dem med jer.",
      "I beslutter. Vælger I at ændre noget, hjælper vi med at flytte uden huller i dækningen.",
    ],
  },
  faqHeading: "Det spørger virksomheder typisk om",
  callback: {
    heading: "Vil I hellere bare ringes op?",
    lead: "Skriv jeres nummer, så ringer en rådgiver og gennemgår virksomhedens forsikringer med jer – også uden beløb.",
  },
  band: { title: "Start med virksomhedens årspris", text: "Skriv præmierne, og se tallet samlet med det samme. Bagefter kan I bede en rådgiver gennemgå det." },
};

export const faqPrivat: FaqItem[] = [
  {
    q: "Hvem ringer mig op?",
    a: "En rådgiver fra ForsikringsXperten. Opkaldet handler om din henvendelse: vi gennemgår pris, selvrisiko og dækning med dig, og du bestemmer selv, om du vil ændre noget.",
  },
  {
    q: "Hvad hvis jeg ikke kender min pris?",
    a: "Vælg “Jeg kender ikke min pris” i pristjekket. Så finder rådgiveren beløbet sammen med dig i telefonen. Vil du selv kigge først, står det typisk i netbanken under Betalingsservice eller i forsikringsselskabets app.",
  },
  {
    q: "Er tallet i regneeksemplet et tilbud?",
    a: "Nej. Det er et regnestykke på dit eget beløb, så du kan se, hvad fx 10 % lavere pris ville betyde i kroner. Om du kan få en lavere pris, afhænger af den dækning og selvrisiko, du har brug for.",
  },
  {
    q: "Skal jeg skifte forsikringsselskab?",
    a: "Nej. Gennemgangen er uforpligtende. Nogle gange er svaret, at du allerede er godt dækket til en fornuftig pris – så ved du det.",
  },
  {
    q: "Hvad sker der med de tal, jeg skriver?",
    a: "De bliver i din browser, indtil du selv beder om at blive ringet op. Først da sendes de til rådgiveren sammen med dit navn og nummer. Læs mere i privatlivspolitikken.",
  },
];

export const faqErhverv: FaqItem[] = [
  {
    q: "Hvem ringer os op?",
    a: "En rådgiver fra ForsikringsXperten. Vi gennemgår dækning, selvrisiko og pris med jer ud fra det, I har skrevet, og I bestemmer selv, om I vil ændre noget.",
  },
  {
    q: "Hvad skal vi have klar?",
    a: "Gerne den seneste opkrævning eller policeoversigt. Har I den ikke ved hånden, finder vi tallene sammen i samtalen.",
  },
  {
    q: "Er tallet i regneeksemplet et tilbud?",
    a: "Nej. Det er et regnestykke på jeres egne beløb. Om I kan få en lavere pris, afhænger af den dækning og selvrisiko, virksomheden har brug for.",
  },
  {
    q: "Skal vi skifte selskab?",
    a: "Nej. Gennemgangen er uforpligtende. Er aftalerne allerede de rigtige, er det også et svar.",
  },
  {
    q: "Hvad sker der med de tal, vi skriver?",
    a: "De bliver i jeres browser, indtil I selv beder om at blive ringet op. Først da sendes de til rådgiveren sammen med navn og nummer.",
  },
];
