# Arbejdsudkast — forside, /privat og /erhverv

## Status

Lovable-originalen (https://forsikring-savings-guide.lovable.app) er gendannet i sin
helhed på `/`, `/privat` og `/erhverv` til ejerens gennemsyn. Ordlyd, tal, citater, cases,
foto, beregner og formularer er hentet fra originalens publicerede kildekode, ikke
genskrevet.

Teksten ligger i `src/content/pageCopy.ts`.

**Metode for kommende ændringer:** Hook → Story → Offer. Ordene bruges kun her.

## Arbejdsaftale

Indhold ændres, skjules, flyttes eller fjernes kun efter ejerens udtrykkelige ja. Det
gælder også ændringer via feature flags og konfiguration, der gør indhold usynligt.
Forslag fremlægges sådan: det eksisterende element, begrundelsen og det konkrete forslag.
Se også `docs/overdragelse.md`.

## Dokumentationsspørgsmål før offentliggørelse

Alle punkter står på siden nu. Ingen af dem er dokumenteret i projektet
(`src/config/site.ts`, `src/content/cases.ts`). Ejeren tager stilling til hvert punkt.

| # | Element (ordlyd) | Hvor | Hvad der mangler |
|---|---|---|---|
| 1 | "4,9/5 baseret på 500+ kunder", "4,9/5 Tilfredshed", "500+ Kunder", "180+ Virksomheder", "4,9/5 Gennemsnitlig kundetilfredshed", "500+ Glade kunder", "5.000+ Forsikringer gennemgået" | `/` hero-badge, hero-kort, tal-bånd | Kilde til bedømmelse og antal kunder, virksomheder og gennemgange |
| 2 | "4.300 kr." / "Vores kunder sparer i gennemsnit 4.300 kr. om året" / "Gennemsnitlig årlig besparelse" / "-27 %" | `/` hero og tal-bånd, `/privat` hero | Beregningsgrundlag for gennemsnitsbesparelsen |
| 3 | "Typisk besparelse: …" (9 privatprodukter, 9 brancher) | `/privat` kort, `/erhverv` branchekort | Grundlag for intervallerne |
| 4 | "spar op til 35 %" (sidetitel `/`, beskrivelse `/privat`), "typisk 8-35 % besparelse" (beskrivelse `/erhverv`), "Gennemsnitlig erhvervsbesparelse er 8-35 % af præmien" | Metadata og CTA-bånd på `/erhverv` | Grundlag. "spar op til" står på projektets liste over formuleringer, der kræver dokumentation (`docs/COMPLIANCE.md` §2) |
| 5 | Beregnerens estimat ("Du kan muligvis spare mellem …", 9–27 % af grundpræmier) og "Estimatet er baseret på gennemsnitlige besparelser …" | `/#beregner` | Grundlag for procentsatser og grundpræmier |
| 6 | Citater: Jesper H. (Husejer, Odense), Louise B. (Børnefamilie, København), Anders M. (Direktør, produktionsvirksomhed) | `/` "Kunder der allerede sparer" | Er det rigtige kunder? Samtykke til navn og citat? |
| 7 | Cases: Familien Kjær, Aarhus (9.240 kr./år), Nordvest Byg ApS (48.600 kr./år), Restaurant Havnegade (17.400 kr./år). Data for Søgaard Landbrug I/S, Lyngby Ejendomme A/S og Mette, selvstændig konsulent ligger også i `pageCopy.ts`. | `/` kundehistorier | Rigtige kunder? Samtykke? Dokumenterede beløb? |
| 8 | Navnebånd: Nordvest Byg, Havnegade Group, Søgaard Landbrug, Lyngby Ejendomme, TransNord, Kontorhuset | `/` under tal-båndet | Er det kunder, og må de nævnes? |
| 9 | "Certificeret rådgiver", "Certificeret forsikringsrådgiver", "Registreret forsikringsformidler", "Vi er registrerede forsikringsformidlere", "Forsikringsformidling", "En certificeret rådgiver gennemgår …" | `/` hero-kort, trin, "Rådgivning du kan stole på", footer, takkebesked | Registrering (Finanstilsynet) og certificering |
| 10 | Rådgiverfoto (`/images/hero-advisor.jpg`) med alt-teksten "Certificeret forsikringsrådgiver fra Forsikringxperten på kontor" | `/` hero, desktop | Er personen en af virksomhedens rådgivere, og er der samtykke? Ellers er det et stockfoto præsenteret som rådgiver (`docs/COMPLIANCE.md` §4) |
| 11 | "Vi sammenligner dine forsikringer", "Vi sammenligner markedet", "på tværs af selskaberne", "forhandler med selskaberne", "Markedsforhandling", "forhandler på dine vegne", "hvilke selskaber vi sammenligner", "uvildig" | `/`, `/erhverv`, footer, metadata | Markedsdækning (`providerRelationship` er "unknown"). "uvildig" er en reguleret betegnelse |
| 12 | "Svar inden for 24 timer", "Svar på 24 timer", "Vi ringer inden for 24 timer på hverdage", "samme eller næste hverdag" | `/`, CTA-bånd, footer, takkebesked | Svartid. `site.ts` siger i dag "inden for 1-2 hverdage" (ikke bekræftet) |
| 13 | "Skifter du, klarer vi opsigelse og flytning for dig", "klarer vi papirarbejdet", "Vi opsiger og flytter for dig", "Implementering: vi opsiger, flytter …", "Årlig opfølgning" | `/`, beregnerens resultat, `/erhverv` | `handlesSwitching` er ikke bekræftet |
| 14 | "gratis", "100 % gratis", "Book gratis gennemgang", "Book gratis risikogennemgang", "Gratis og uforpligtende" | Overalt | **Afventer ejerens forretningsmæssige bekræftelse.** Status: `businessModel.reviewIsFree` er *ikke* bekræftet. Visning: `contentReview.showFreeWording: true` i `src/config/site.ts` viser originalens ordlyd på previewet. De to er adskilt, så visning ikke tæller som godkendelse |
| 15 | "Én fast rådgiver", "Du beholder mindst samme dækning – oftest bedre", "Du får din besparelse i kroner og øre" | `/` og beregneren | Serviceløfter |
| 16 | Telefon "+45 70 12 34 56", e-mail "kontakt@forsikringxperten.dk", "CVR 00000000" | Footer og mobilens ring-knap | Nummeret ligner en pladsholder. CVR er en pladsholder. Er postkassen i drift? |
| 17 | Formularerne "Bliv ringet op", "Få dine privatforsikringer tjekket", "Få en erhvervsgennemgang" og beregnerens "Få din præcise besparelse" | `/`, `/privat`, `/erhverv`, `/#beregner` | **Løst funktionelt (godkendt):** De sender nu til `/api/leads` og takker først, når leadet er gemt. Tilbage: (a) Formularen på forsiden spørger ikke om segment og gemmes som "privat" med formular "Forside – Bliv ringet op (segment ikke valgt af kunden)". (b) Formularernes samtykketekst (originalens) gemmes ordret pr. lead. Den adskiller sig fra spørgeflowets |

## Forslag, der venter på ja

Intet af dette er gennemført.

1. ~~**Formularerne (punkt 17).**~~ Gennemført efter ejerens godkendelse. Tilbage:
   - *Segmentvalg på forsidens formular.* Den spørger i dag ikke om privat eller erhverv.
     - *Begrundelse:* Rådgiveren ved ikke, hvilket segment kunden hører til.
     - *Forslag:* Et valg mellem Privat og Erhverv over felterne. Det er en indholdsændring og venter på ja.
2. **Knapfarven.** Den originale orange `#fa6e1d` giver hvid tekst 2,9:1 kontrast (WCAG kræver 4,5:1 for almindelig tekst og 3:1 for stor tekst).
   - *Forslag:* Brug `#e55a00` (3,6:1) til knapper, og behold den lyse orange til tal og logo.
3. **"Se alle kundehistorier".** Knappen fører til `/cases`, som i dag er en tom side, fordi `cases.ts` er tom med vilje.
   - *Forslag:* Byg originalens kundehistorie-side med de seks cases fra `pageCopy.ts`, når punkt 6–7 er afklaret.
4. **Mørk tilstand.** Originalens måne-knap i toppen (mørk tilstand) er endnu ikke genskabt.
   - *Begrundelse:* Den kræver et mørkt farvesæt for hele sitet, også funnelen.
   - *Forslag:* Genskab den, hvis ejeren ønsker det.

## Afvigelser fra originalen, der skyldes projektets struktur

Disse er ikke indholdsændringer.

| Original | Her | Hvorfor |
|---|---|---|
| Privat og Erhverv åbner `/privatforsikringer` og `/erhvervsforsikringer` | De åbner `/privat` og `/erhverv` | Aftalt navigation |
| "Book gratis gennemgang" går til `/book-moede` | Går til forsikringstjekket. På `/privat` og `/erhverv` er segmentet valgt | Aftalt kunderejse ind i det rigtige formulartrin |
| "Bliv ringet op" går til `/kontakt` | Ruller til formularen på samme side (`#ring-op`) | Formularen ligger på siden |
| "Beregn besparelse" / "Beregn min besparelse" går til `/beregn-besparelse` | Går til `/#beregner` | Beregneren ligger på forsiden |
| "Kundehistorier" går til `/kundehistorier` | Går til `/#kundehistorier` i topbaren og `/cases` fra knappen | Der er ingen separat side (se forslag 3) |
| "Blog" går til `/blog` | Går til `/guides` | Projektets artikler |
| Footer | Med produktkolonner (Privat og Erhverv) og juridiske links samt cookieindstillinger | Holder produktsiderne linket og samtykket tilgængeligt |
| Bundbjælke på mobil, altid synlig | Vises efter 400 px og viger for sidens egne orange knapper | Aftalt tidligere (to orange knapper på én gang) |
| `/forside-b` | Samme side med overskriften "Hvad betaler du for – og hvad står du selv med?" | Tidligere aftalt A/B-test af overskriften |
