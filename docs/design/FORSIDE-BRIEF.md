# Designproblem til frontend-design — Forsikringxperten, forsiden

Materiale: `claude/forside-konvertering-v2` @ `df191b9`, renderet med
`next start`. Billeder: første skærm og hele siden, mobil 390×844 og desktop
1440×900, samt én ramme pr. sektion på mobil.

## Opgaven

En tømrermester kommer fra en Meta-annonce om at få et **modbud**. En
privatkunde kommer for at **sammenligne familiens forsikringer**. Begge lander
på den samme forside, hvor det første, de ser, er en police med én linje
markeret med grønt.

To spørgsmål:

1. Hvordan får vi det dokument til at føles som **begyndelsen på en nyttig
   rådgivning** — ikke som en illustration af et problem?
2. Hvordan får **hver af de to personer** øje på sit næste skridt uden at
   skulle læse sig frem til det?

## Sådan ser siden ud i dag

Mobil: 8.828 px i alt, cirka 10,5 skærme. Desktop: 5.274 px.

| # | Sektion | Mobilhøjde | Hvad den gør |
|---|---------|-----------:|--------------|
| 0 | Hero | 846 px | Overskrift + policeudsnit med markeret selvrisiko + rådgivernote + tre indgange i ét kort |
| 1 | To aftaler | 1.320 px | 110 ords brødtekst, derefter to policekort stablet lodret (Aftale A, Aftale B), ét punkt markeret i hver |
| 2 | Privat/erhverv | 1.587 px | To paneler, hver med fire genkendelsespunkter, områdechips og en grøn knap |
| 3 | Fire trin | 1.024 px | Nummererede cirkler, overskrift, brødtekst |
| 4 | Områder | 1.116 px | To linklister (Privat, Erhverv) |
| 5 | FAQ | 753 px | Accordion |
| 6 | Afsluttende CTA | 526 px | "Få et forsikringstjek" + "Book en samtale" |
| 7 | Footer | 1.450 px | |

Interaktioner i dag: heroens tre indgange er links med pending-feedback
(`useLinkStatus`), den faste mobilbundknap dukker op efter 400 px og trækker
sig, når en `[data-cta-primary]`-knap er på skærmen, FAQ er en accordion.
Ingen scroll-drevet animation.

## Hvad jeg selv mener er svagt — udfordr det

- **"To aftaler"-sektionen virker ikke på en telefon.** Hele pointen er, at
  to aftaler står ved siden af hinanden og adskiller sig ét sted. På 390 px
  er de stablet: man ser Aftale A, scroller, ser Aftale B. Sammenligningen
  sker i hukommelsen, ikke på skærmen. Det er sidens vigtigste idé, og den er
  usynlig præcis dér, hvor trafikken kommer fra.
- **Første scroll afslører ingenting.** Efter heroen møder man 110 ords
  brødtekst. Der er intet, der trækker øjet videre.
- **"Fire trin" kunne ligge på enhver dansk virksomhedsside.** Nummererede
  cirkler, overskrift, to linjer. Den fortæller intet, man ikke gættede.
- **"Områder" er linkplumbing på forsiden.** 1.116 px til to lister.
- **Den grønne knap optræder fire gange** med tre forskellige tekster
  ("Forsikringstjek" i headeren, "Sammenlign…"/"Få et modbud…" i heroen og
  panelet, "Start forsikringstjek" i bundbjælken, "Få et forsikringstjek" i
  den afsluttende CTA). Segmentvalget forsvinder undervejs.
- **Orddeling i H2:** "du bestem-mer" på mobil i sektion 3.
- **Footeren fylder 1.450 px** — 1,7 skærm.

## Spørgsmål, jeg vil have svar på

1. Hvor lander øjet først på første mobilskærm — og er det det rigtige sted?
2. Hvilken detalje bliver hængende i hukommelsen efter fem sekunder?
3. Hvilken del ligner stadig en standardskabelon?
4. Markeringen (grøn fremhævning af én policelinje) er tænkt som signatur.
   Er samspillet mellem **policelinje → grøn markering → rådgivernote**
   stærkt nok til, at man intuitivt forstår ydelsen? Hvis ikke, hvad mangler?
5. Hvordan skelner en tømrermester og en privatkunde deres vej på første
   skærm uden at læse?

## Bindinger

- Tre indgange skal bevares: `?type=privat`, `?type=erhverv`, `?intent=tilbud`.
- Formularlogik og tracking må ikke ændres. To hero-varianter (`/` og
  `/forside-b`) skal fortsat kunne vurderes isoleret; kun rådgivernoten må
  være forskellig mellem dem.
- Regneeksempler skal være tydeligt mærket "EKSEMPEL". Ingen kundecases,
  anmeldelser, kundetal eller besparelsestal — intet af det er dokumenteret.
  "Lars og de 17.000 kr." er en idé, ikke en case.
- Brandfarver: navy `#0c1a2b`, grøn `#0a7d4d`, markering `#cdf2df`,
  highlight på mørk `#4ade9a`.
- Reduceret bevægelse, tastaturbetjening og hurtig respons skal bevares.
