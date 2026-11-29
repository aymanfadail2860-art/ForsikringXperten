# Gavmild og "loyale kunder betaler mere" — analyse til gennemsyn

Dato: 2026-11-29.

**Kilder:**
- https://www.gavmild.dk/ og `/beregner`, gennemgået i browser ved 390 og 1440 px. Sparetesten er kun fulgt til første trin. Der er ikke indsendt data.
- Konkurrencerådets analyse "Konkurrencen på markedet for skadesforsikringer til private" (1. april 2025): analysesiden og den fulde rapport.

**Sammenlignet med:** ForsikringsXpertens forside, `/privat` og `/erhverv` på commit `5fa0ae6`.

Dette er analyse og tekstforslag. Intet her er indført på siden (se arbejdsaftalen i `docs/overdragelse.md`).

## Tre slags tal, der skal holdes adskilt

| Type | Eksempel | Hvem står inde for det |
|---|---|---|
| Gavmilds egne kundetal | "3.300 kr. er i snit det nye Gavmild kunder sparede i 2025", "De største besparelser findes hos kunder med +5 års anciennitet" | Gavmild, om Gavmilds egne kunder og eget produkt. Kan ikke bruges af os |
| Markedsfund fra Konkurrencerådet | 7-8 procentpoint højere margin efter 10+ år, 80 % markedsandel for de fem største, +45 % prisudvikling på hus og indbo mod EU | En offentlig myndighed. Kan citeres med kilde og korrekt gengivelse |
| ForsikringsXpertens egne resultater | "4.300 kr.", "4,9/5", cases på siden i dag | Afventer dokumentation (`docs/copy/arbejdsudkast.md`, punkt 1–7) |

## Hvad Konkurrencerådets undersøgelse faktisk viser

**Datagrundlag og omfang**
- Omkring 7,4 millioner private skadesforsikringspolicer er koblet med registerdata fra Danmarks Statistik.
- Produkterne er **bil-, hus-, indbo- og ulykkesforsikring** til private. Erhvervsforsikringer indgår ikke.

**Loyalitetsbetaling**
- For **bil-, hus- og indboforsikring** har en kunde med 10 års anciennitet eller mere en estimeret **margin, der er 7-8 procentpoint højere** end en ny kunde.
- Det gælder ved samme forventede skadesomkostninger og er estimeret i en økonometrisk model, der kontrollerer for forskelle mellem selskaber.
- For ulykkesforsikring er der ingen klar sammenhæng mellem anciennitet og margin.

**Sådan skal tallet forstås**
- **Margin, ikke pris:** Det er en forskel i *margin* målt i procentpoint, ikke "7-8 % højere pris". Hvor meget mere kunden betaler i kroner, afhænger af selskabets marginniveau. Det står ikke som et prisløft i rapporten.
- **Et gennemsnit:** Spredningen er stor. Hos nogle selskaber er forskellen 30-35 procentpoint på hus og indbo. Ét selskab *belønner* loyale kunder med 4-6 procentpoint lavere margin.
- **Hurtigst i starten:** Marginen stiger hurtigst i de første 3-4 år og flader derefter ud i forskellig grad.
- **Ingen besparelsesberegning:** Tallet siger ikke, hvad en bestemt kunde ville spare ved at skifte.
- **Gavmilds gengivelse er upræcis:** Gavmild skriver "7-8% mere betaler loyale kunder i gennemsnit efter 10 år". Undersøgelsen måler procentpoint margin, ikke procent pris.

**Andre fund, der er relevante for os**
- Kunder over 65 år, kunder med 9. klasse som længste uddannelse og kunder med lav finansiel forståelse bidrager mere til indtjeningen end andre med samme risiko.
- De fem største selskaber stod i 2023 for ca. 80 % af omsætningen fra skadesforsikringer til private.
- Priserne er steget 10 % mere end i EU siden midten af 90'erne, og 45 % mere for hus og indbo. Det skyldes især stigninger frem til 2010.
- En husstand bruger i snit knap 16.000 kr. om året på skadesforsikringer. Det er 4,4 % af forbruget.
- Prisen på eksisterende policer reguleres som branchenorm med det private lønindeks, og den regulering **varsles ikke særskilt**.
- De fleste forbrugere tror ikke, at anciennitet påvirker prisen. 25 % tror, de får en bedre pris med tiden.

## Hvordan Gavmild fører læseren fra loyalitet til handling

Loyalitet optræder to gange:

1. **Kortet "3.300 kr."** lige efter heroen. "De største besparelser findes hos kunder med +5 års anciennitet hos det gamle selskab" står direkte over knappen "Beregn besparelse nu". Læseren med mange års anciennitet får at vide, at netop hun er den, der kan spare mest, og får knappen i samme øjeblik.
   - Tallet og påstanden er Gavmilds egne kundedata.
2. **Missionssektionen** "Hey, der er faktisk noget riv-ruskende-galt-her" med tre fund: 80 %, +45 % og 7-8 %. Den slutter med "Kunder straffes for loyalitet. Kilde: Rapport fra Konkurrence og Forbrugerstyrelsen."
   - Markedsfundet giver en fjende (systemet) og en grund til at handle.
   - Derefter kommer Gavmilds produktløfter, en betingelsestabel og til sidst "Har du 2 minutter?" med "Få et tilbud" og "Prøv sparetesten".

**Grebet:** Egne kundedata gør det personligt ("du med 5+ år"), myndighedstallet gør det troværdigt ("det er dokumenteret"), og sparetesten er altid ét tryk væk.

## A. Det gode, vi kan bruge (prioriteret)

1. **Sparetesten starter på første skærm.**
   - *Hos Gavmild:* Heroen på mobil har pillen "Prøv sparetesten · Tager kun 2 minutter" og et adressefelt direkte under overskriften.
   - *Derfor:* En Meta-besøgende på telefon kan gå i gang uden at scrolle. Første trin er lille og konkret.
   - *Hos os:* Beregneren ligger som fjerde sektion. Første trin, "Er du privat eller erhverv?", kunne stå i heroen på forsiden, og med "Privat" forvalgt på `/privat`.
   - *Med vores ord:* "Se hvad du kan spare · Tager ca. 2 minutter", og derunder knapperne "Privat" og "Erhverv".
2. **Et myndighedsfund med kilde som forklaring på, hvorfor et tjek betaler sig.**
   - *Hos Gavmild:* Missionssektionen med 7-8 % og "Kilde: … Konkurrence og Forbrugerstyrelsen".
   - *Derfor:* Det svarer på "hvorfor skulle jeg?" uden at læne sig op ad egne, udokumenterede tal.
   - *Hos os:* `/privat`, mellem heroen og policekortene.
   - *Med vores ord:* "Konkurrencerådet fandt, at kunder med 10 års anciennitet på bil, hus og indbo i gennemsnit giver selskabet en højere margin end nye kunder med samme risiko." Se forslagene nedenfor.
3. **En personlig indgang til testen.**
   - *Hos Gavmild:* `/beregner`: "Skal vi undersøge, hvad andre som dig har sparet? Vi starter med din adresse".
   - *Derfor:* Spørgsmålet inviterer, og første trin er let at svare på.
   - *Hos os:* Overskriften over beregneren eller dens første trin.
   - *Med vores ord:* "Skal vi se på dine forsikringer? Vi starter med, hvilke du har."
4. **Frygten for at stå uden dækning tages direkte.**
   - *Hos Gavmild:* Trin 03, "Du er i gang!": "… så du aldrig står uden dækning."
   - *Derfor:* Det er den mest konkrete grund til ikke at skifte.
   - *Hos os:* Trin 3 i "Sådan fungerer det" og på `/privat`. Kun hvis det er dokumenteret, at vi håndterer skiftet (`handlesSwitching`).
   - *Med vores ord:* "Skifter du, sørger vi for, at den nye forsikring starter, før den gamle stopper."
5. **En kort afsluttende opfordring.**
   - *Hos Gavmild:* "Har du 2 minutter? Vi kan muligvis give dig en besparelse".
   - *Derfor:* Den er kort, ærlig ("muligvis") og har én handling.
   - *Hos os:* CTA-båndet.
   - *Med vores ord:* "Har du 2 minutter? Så ser vi på, hvad du betaler, og hvor du står uden dækning."
6. **Kundeudsagn med én konkret detalje.**
   - *Hos Gavmild:* Cecilie, maj 2026: "indsendte regning fredag middag, fik svar mandag formiddag, penge på konto tirsdag".
   - *Derfor:* En detalje og en dato slår ros i almindelighed.
   - *Hos os:* De filmede kundecases, når de findes. Én detalje, ét beløb og en dato.
   - *Med vores ord:* For eksempel en tømrer, der fortæller, hvilken linje i aftalen rådgiveren fandt. Kun med en rigtig kunde og samtykke.

## B. Det, vi bør fravælge

1. **Betingelsestabellen "Andre vs. Gavmild"** med binding 6 måneder, opsigelsesgebyr 200-1.200 kr., betalingsgebyr 9,50 kr. og +3 % for månedsbetaling.
   - Den sammenligner Gavmilds eget produkt (formidlet for Eir Försäkring) med "andre".
   - Som rådgivere har vi intet eget produkt at stille op. Påstande om andre selskabers gebyrer skulle vi selv dokumentere, og de varierer fra selskab til selskab.
2. **Løfter om skadesbehandling:** "svarer altid på skadesanmeldelser indenfor 2 hverdage", "Direkte udbetaling til din NemKonto" og hundeudsagnet om hurtig udbetaling. Det er forsikringsselskabets ydelse, ikke vores.
3. **Prispositionering som selskab:** "Gavmilde priser", "Vi vil vise hvad en god forsikring bør koste", "Ingen binding … skift hver måned". Det er en produktpris. Vi kan kun love at undersøge prisen.
4. **Gavmilds egne besparelsestal** ("3.300 kr.", "+5 års anciennitet", "Sparede 4.500 kr./år"). De gælder Gavmilds kunder og kan ikke overføres til os.
5. **Gengivelsen "7-8% mere betaler loyale kunder".** Den kan ikke kopieres, fordi undersøgelsen måler procentpoint margin. Vi skal gengive tallet korrekt.
6. **"Det næsten 5-stjernede alternativ til de store selskaber" og Trustpilot 3.000+.** Det kræver vores egne, verificerede anmeldelser.
7. **Fjendebilledet "de store selskaber".** Vores forhold til selskaberne er udokumenteret (`providerRelationship: "unknown"`). Vi kan komme til at samarbejde med dem. Sigt i stedet mod *mekanismen* (stilfærdig regulering, anciennitet), ikke mod navngivne aktører.

## C. Fællesnævnere

| Greb | Gavmild | ForsikringsXperten | Hvem løser det bedst |
|---|---|---|---|
| Sparetest | I heroen. Starter med adresse, ca. 9 trin på en separat side (fulgt til trin 1) | Fjerde sektion på forsiden. 3 trin, og estimatet vises *før* kontaktoplysningerne | **Gavmild på indgangen** (første skærm). **Vi på tempo og "værdi før kontaktdata"**. Vores estimat (9-27 % af grundpræmier) mangler dokumentation, punkt 5 |
| Kundehistorier | Trustpilot-anmeldelser med navn og måned plus én kundes besparelse | 3 citater og 3 cases med Udfordring, Løsning og Besparelse | **Vores struktur** passer bedst til en rådgiver (den viser, hvad eksperten fandt). **Gavmild har stærkere troværdighed** (ekstern verifikation og dato). Kombinér, når vi har rigtige, filmede cases |
| Bliv ringet op / tilbud | "Få et tilbud" (8 gange) til en separat side. "Tag en uforpligtende snak med en Forsikringsrådgiver" | Formularen ligger på siden med segmentvalg på forsiden, og den takker først, når leadet er gemt. Spørgeflowet har segmentet valgt | **Vi.** Formularen er på stedet og kræver færre skift. Gavmilds formular er ikke testet her |
| Markedstal | Tre KFST-fund med kilde | Egne tal (4,9/5, 500+, 4.300 kr.), som afventer dokumentation | **Gavmild.** Ekstern kilde slår udokumenterede egne tal |
| Tre trin | "Vi lærer hinanden at kende → Aabra-ka-dabra → Du er i gang", med fokus på at skifte uden huller | "Du sender dine policer → Vi sammenligner markedet → Du får et klart svar", med fokus på metoden | **Gavmild på frygten** (aldrig uden dækning). **Vi på metoden.** Vores trin 2 afventer dokumentation, punkt 9 og 11 |
| Første mobilskærm | Overskrift, sparetest-pille og adressefelt (handlingen er på skærmen), derefter et foto med Trustpilot-skilt | Badge, overskrift, lead, "Book gratis gennemgang", "Bliv ringet op" og tre tjekpunkter | **Gavmild.** Én handling, der føles som et lille første skridt. Vores to knapper fører til en formular |

## Erhverv

Undersøgelsen gælder kun private. Til `/erhverv` foreslås en selvstændig kreativ idé uden tal: **"Hvornår fik firmaets aftale sidst et modbud?"**

## To Hook–Story–Offer-forslag til `/privat`

**1 — Mange år i samme selskab**

> **Hook:** Har du haft samme forsikringsselskab i ti år?
>
> **Story:** Så er du langt fra den eneste. Konkurrencerådet har gennemgået 7,4 millioner private forsikringer. På bil, hus og indbo tjener selskaberne i gennemsnit mere på kunder, der har været der i ti år, end på nye kunder med samme risiko. Ét af de undersøgte selskaber belønnede loyale kunder, de fleste gjorde det modsatte. Det står ikke på din opkrævning, hvilken slags selskab du er hos.
>
> **Offer:** Vi gennemgår, hvad du betaler for bil, hus og indbo, og hvor dækningen eventuelt har huller. Du får svaret fra en rådgiver og bestemmer selv, om du vil gøre noget.
> Knap: *Book gratis gennemgang*
> Kilde under teksten: *Konkurrencerådet: "Konkurrencen på markedet for skadesforsikringer til private", april 2025.*

**2 — Endnu en opkrævning**

> **Hook:** Kom der endnu en forsikringsopkrævning?
>
> **Story:** Beløbet er sikkert lidt højere end sidste år. Forsikringsselskaberne regulerer normalt prisen på eksisterende forsikringer i takt med lønudviklingen, og den stigning skal ikke varsles særskilt. Prisen kan altså vokse år for år, uden at du får besked, og uden at nogen ser på, om forsikringen stadig passer til dit liv.
>
> **Offer:** Vi gennemgår, hvad du betaler, og hvor dækningen eventuelt har huller. Du får svaret fra en rådgiver og bestemmer selv, om du vil gøre noget.
> Knap: *Book gratis gennemgang*
> Kilde: *Konkurrencerådet, april 2025.*

**Stærkest: forslag 1.**
- *Hvorfor:* Kunden kan kende sig selv i spørgsmålet ("ti år" svarer præcist til undersøgelsens målegruppe). Tallet bag gengives korrekt uden at blive gjort til en pris, og det skjulte ("det står ikke på din opkrævning") skaber nysgerrighed efter netop vores ydelse.
- *Forslag 2's bedste sætning* (reguleringen varsles ikke) kan bruges som støtte i en senere sektion.

**Test:** som en separat version af `/privat` (fx `/privat-b`, `noindex`), samme mønster som `/forside-b`.
- *Hvad udskiftes:* Kun heroens overskrift og lead, plus én kildelinje. Knapper, kort og formular er identiske.
- *Trafik:* Meta-annoncer fordeles 50/50 på de to URL'er.
- *Måles på:* klik på hero-knappen (`cta_location = segment_hero`), starter i spørgeflowet (`lead_flow_started`) og gemte henvendelser pr. `landing_page`.
