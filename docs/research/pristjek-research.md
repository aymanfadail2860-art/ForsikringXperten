# Research bag pristjekket (2026-12-08)

Fire spor: danske sider (A), udenlandske sider (B), gode beregnere (C) og kundernes eget sprog (D). Herunder står de fem fund, der styrede byggeriet. Hvert fund har kilde, observation, vurdering og beslutning.

Observationer er det, vi så på siden. Forventede effekter er hypoteser og er ikke målt.

| # | Kilde (URL) | Det ser og kan den besøgende | Greb | Hvorfor det passer (hypotese) | Beslutning – det byggede |
|---|---|---|---|---|---|
| 1 | Gavmild – beregner.gavmild.dk/?variant=beregner-direkte (åbnes fra gavmild.dk) | Ét spørgsmål pr. skærm, synlig "Tilbage", tidligere svar kan rettes, og der er en linje om privatliv på hvert trin. | Lav friktion pr. trin og fortrydelse uden straf | Små, sikre trin giver flere, der går hele vejen. Gavmild er en dansk side med samme målgruppe. | Pristjekket har ét trin pr. skærm, "Trin n af N" og "Tilbage" på hvert trin. Beløb kan rettes direkte i resultatet ("Ret beløb"), og privatlivslinjen står under beløbsfelterne. |
| 2 | findforsikring.dk/bilforsikring ("Tryk her for at fortsætte uden nummerplade") og MoneySuperMarket car insurance ("Don't worry if you don't have this yet") | Man kan fortsætte uden de oplysninger, man ikke har ved hånden. | En nødudgang for den usikre besøgende | Mange kender månedsbeløbet i netbanken, men ikke policen. Uden en nødudgang stopper de. | Knappen "Jeg kender ikke min pris" viser, hvor beløbet står (Betalingsservice, selskabets app, policen) og fører direkte til "Bliv ringet op uden beløb". |
| 3 | MoneySuperMarket: "This is a guide, not a guarantee of savings" | Tallet er tydeligt mærket som vejledende. | Ærlig mærkning af tal | Den gamle beregner viste besparelser på 9–27 % uden dokumenteret grundlag. En mærket regning på kundens egne tal kan vi stå inde for. | Kunden ser sin egen årspris (kr./md. × 12). Besparelsen vises kun som et mærket "Regneeksempel" (5/10/15 %), og regnestykket står under "Sådan er tallet regnet". Linjen "ikke et tilbud" står i både beregner og CRM. |
| 4 | Trustpilot-anmeldelser af store danske selskaber (fx Tryg og Alka): klager over årlige prisstigninger og over pågående salgsopkald | Kundernes egne ord: "prisen steg igen", "de blev ved med at ringe". | Kundens sprog i krog og mikrotekst | Prisen er det, folk mærker. Frygten for at blive solgt til er det, der holder dem fra at skrive deres nummer. | Krogen handler om årsprisen. Telefonfeltet har teksten "En rådgiver ringer dig op om din henvendelse – ikke om andet", og "Du bestemmer selv" og "Ingen binding" står ved hver knap. |
| 5 | Tryg erhverv (knaptekst, der ikke svarer til, hvad der sker) og minforsikringsmaegler.dk (fire nummererede trin) | Hos Tryg lover knapperne noget andet end det, man møder. Hos minforsikringsmægler forklarer fire trin forløbet. | Knapper, der siger, hvad der sker, og et synligt forløb | Folk trykker mere trygt, når de ved, hvad næste skridt er. | Alle knapper fuldender sætningen "Når kunden trykker her, sker der …" (se nedenfor). Sektionerne "Sådan foregår en gennemgang" og "Sådan arbejder vi med erhverv" har trinnene nummereret. |

Det sidste fund fra Gavmild om månedsbetaling ("Månedsbetaling +3 % tillæg") blev til en neutral note ved beløbsfelterne. Noten nævner ingen procent, fordi tillægget varierer fra selskab til selskab.

## Tilbuddet pr. segment (internt)

| Situation | Krog | Tilbud | Første skridt |
|---|---|---|---|
| Privat bil (annonce P1) | Hvad betaler du for din bilforsikring om året? | Se årsprisen nu. En rådgiver gennemgår pris, selvrisiko og dækning og undersøger, om du kan få det, du har brug for, til en lavere pris. | `/privat?forsikring=bil` åbner på bilbeløbet. |
| Privat samlet | Hvad betaler du for dine forsikringer – og hvordan er du dækket? | Fra månedstræk til samlet årspris. Rådgiveren leder efter huller og overlap. | Vælg forsikringer, og skriv beløb. |
| Erhverv (ejerleder) | Passer jeres forsikringer stadig til det arbejde, I laver i dag? | En ny medarbejder, en solgt maskine eller andet værktøj i varebilen: dækningen holdes op mod driften, som den er i dag. | Vælg virksomhedens forsikringer, og skriv præmier. |

## Hero-retninger (to pr. side; den valgte er markeret)

Retningerne og begrundelserne står også i `src/content/sider.ts` (`heroDirections`).

- **Forside**
  - A (valgt): "Hvad koster dine forsikringer om året?" Overskriften er selv første skridt og besvares i pristjekket ved siden af.
  - B (kører på /forside-b): "Passer dine forsikringer stadig – og betaler du den rigtige pris?"
- **/privat**
  - B (valgt, allerede godkendt): "Hvad betaler du for dine forsikringer – og hvordan er du dækket?"
  - A: "Hvad betaler du for dine forsikringer om året?"
- **/erhverv**
  - B (valgt, allerede godkendt): "Passer jeres forsikringer stadig til det arbejde, I laver i dag?" En ejerleder genkender en ændret drift før en præmie.
  - A: "Hvad betaler virksomheden for sine forsikringer om året?"

## Hvad sker der, når kunden trykker?

| Knap | Når kunden trykker her, sker der … |
|---|---|
| Mine egne forsikringer / Virksomhedens forsikringer | … pristjekket går videre til valget af forsikringer. |
| Videre til beløb | … der vises et beløbsfelt for hver valgt forsikring. |
| Se min årspris | … årsprisen og et mærket regneeksempel vises. Der er stadig ingen kontaktfelter. |
| Jeg kender ikke min pris | … kunden ser, hvor beløbet står, og kan blive ringet op uden beløb. |
| Få en rådgiver til at gennemgå min pris | … kontaktfelterne åbner med kundens tal opsummeret. |
| Ring mig op | … henvendelsen gemmes. "Tak" vises først, når serveren har bekræftet det. |
| Tjek din årspris / Fortsæt pristjekket / Få din pris gennemgået (header, sticky, sektioner) | … siden ruller til pristjekket og fortsætter på det trin, kunden nåede til. Er resultatet vist, åbner kontakttrinnet. |
| Vil du hellere bare ringes op? | … siden ruller til den korte "Bliv ringet op"-formular. |
