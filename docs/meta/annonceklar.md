# Meta-lancering af /erhverv og /privat (opdateret 2026-11-30)

- **Branch:** `claude/lead-crm`. Udgivelsesbranch: `udgivelse`.
- **Preview** (kræver Vercel-login):
  - https://forsikringxperten-git-claude-lead-crm-skrotnu.vercel.app/erhverv
  - https://forsikringxperten-git-claude-lead-crm-skrotnu.vercel.app/privat
- **Klar til udgivelse:** `f0f68f9` (se "Udgivelse").

## 1. Status

| Kontrol | Lokalt | Deployet preview | Offentligt domæne |
|---|---|---|---|
| Godkendt første skærm og mobilversion. Hele "Start forsikringstjek" synlig ved 375 × 635 med banneret åbent | Bevist (/erhverv 51 px, /privat 25 px luft) | Tekst og mobilstil serveres | Mangler |
| Lead gemmes og ses i rådgiverens kø med telefon, segment, formular og kampagne | Bevist, 6 forløb | Ikke muligt: previewet er lukket bag Vercel-login for testbrowseren | Mangler |
| Kampagnesporing kun med samtykke (intet valg, "Kun nødvendige", tilbagetrukket) | Bevist | Koden er deployet | Mangler |
| Trinstatistik kun med samtykke til statistik | Bevist | Koden er deployet | Mangler |
| Meta Lead fra browser og server med samme ID, kun med samtykke | Bevist mod en lokal opsamler | Intet Pixel-ID på preview | Meta Test Events (dig) |
| Linkforhåndsvisning: billede med logo, brandfarver og godkendt overskrift | Bevist | Billederne serveres | Mangler (kræver domæne) |
| Metadata uden gamle løfter | **Fejler**: titel og beskrivelse lover stadig "gratis" og "8–35 %" / "op til 35 %" | **Fejler** (samme) | `npm run check:metadata -- https://<domæne>` |
| CRM kræver medarbejderlogin | Bevist | Bevist (`/koe` viser "Log ind") | Mangler |

## 2. Tekstvalg til din godkendelse

Intet herunder er indført. Svar med numrene, fx "1a–1i ja, 3 ja, 7 nej".

### Branchekortene på /erhverv

Rækken "Besparelse: Typisk besparelse: … kr./år" erstattes af et spørgsmål fra kundens hverdag. Overskriften på rækken bliver "Værd at tjekke".

| # | Kort | Nu | Ny tekst |
|---|---|---|---|
| 1a | Restaurant & café | Typisk besparelse: 12.000–48.000 kr./år | Hvis køleanlægget svigter en fredag aften, og I må lukke i en uge – hvem betaler så for varerne og den tabte omsætning? |
| 1b | Bygge & håndværk | Typisk besparelse: 15.000–60.000 kr./år | Står der mere værktøj i bilerne i dag, end da forsikringen blev tegnet? |
| 1c | Transport & logistik | Typisk besparelse: 25.000–120.000 kr./år | Har hver bil sin egen police – eller er de samlet i én aftale, der passer til flåden, som den ser ud nu? |
| 1d | Lager & engros | Typisk besparelse: 18.000–70.000 kr./år | Er varelageret forsikret til det, det koster at købe ind i dag – også i jeres travleste sæson? |
| 1e | Kontor & service | Typisk besparelse: 8.000–35.000 kr./år | Hvis en medarbejder klikker på et falsk link, og jeres systemer står stille i tre dage – er det så dækket? |
| 1f | IT & tech | Typisk besparelse: 10.000–55.000 kr./år | Hvis en fejl i jeres leverance stopper en kundes drift – dækker jeres ansvarsforsikring så fejl i software og rådgivning? |
| 1g | Produktion | Typisk besparelse: 30.000–180.000 kr./år | Hvis jeres vigtigste maskine står stille i to uger – er det kun maskinen, der er dækket, eller også den tabte produktion? |
| 1h | Landbrug | Typisk besparelse: 20.000–95.000 kr./år | Har I bygget om eller til, siden bygningssummerne sidst blev ført ajour? |
| 1i | Ejendomsselskaber | Typisk besparelse: 35.000–250.000 kr./år | Har hver ejendom sin egen police med egne vilkår og forfaldsdatoer – eller er de samlet? |
| 1j | Rækkens overskrift | Besparelse | Værd at tjekke |

### Øvrige uafklarede udsagn på /erhverv og /privat

| # | Nu | Hvor | Ny tekst |
|---|---|---|---|
| 2 | Gennemsnitlig erhvervsbesparelse er 8-35 % af præmien. Gennemgangen er gratis. | /erhverv, det mørke bånd nederst | En rådgiver gennemgår jeres forsikringer med jer og ser efter manglende dækning og penge at spare. |
| 3 | Markedsforhandling: vi indhenter og forhandler tilbud på tværs af selskaberne. | /erhverv, "Sådan arbejder vi med erhverv", trin 3 | Tilbud: vi indhenter tilbud, der passer til jeres risici, og gennemgår dem med jer. |
| 4 | Typisk besparelse: 1.200–4.800 kr./år (og 8 andre beløb) | /privat, de 9 produktkort | Fjern beløbet. Kortet beholder titel og beskrivelse |
| 5 | Få den tjekket gratis | /privat, link på produktkortene | Få den tjekket |
| 6 | Tak for din henvendelse. En certificeret rådgiver kontakter dig inden for 24 timer på hverdage. Du er ikke bundet til noget. | **Takbeskeden** efter "Bliv ringet op" (/erhverv, /privat, forsiden) | Tak for din henvendelse. En rådgiver ringer dig op på det nummer, du har oplyst. Du er ikke bundet til noget. |
| 7 | Udfyld på 30 sekunder – vi ringer dig op og gennemgår dine forsikringer gratis. | Øverst i "Bliv ringet op"-formularerne | Udfyld formularen, så ringer en rådgiver dig op. |
| 8 | 100 % gratis · Ingen binding · Ingen salgspres | Under send-knappen i formularerne | Ingen binding. Hvis "gratis" bekræftes: Gratis · Ingen binding |
| 9 | 100 % gratis og uforpligtende · Svar inden for 24 timer | Det mørke bånd nederst (begge sider og forsiden) | Uforpligtende · En rådgiver ringer op |
| 10 | Gratis gennemgang. Ingen binding. Tager kun 2 minutter at komme i gang. | Båndets undertekst (privat og forside) | Uforpligtende gennemgang. Ingen binding. |

### Facebooks linkforhåndsvisning (titel og beskrivelse)

Billedet er indført. Det viser det originale logo, brandfarverne og den godkendte overskrift. Titel og beskrivelse er ikke ændret.

| # | Side | Nu (serveres) | Ny tekst |
|---|---|---|---|
| 11 | /erhverv | **Erhvervsforsikring \| Gratis risikogennemgang for SMV'er**. "Erhvervsforsikring til SMV'er, håndværkere, transport, landbrug, produktion og ejendomsselskaber. Gratis risikogennemgang – typisk 8-35 % besparelse." | **Erhvervsforsikring \| Forsikringstjek for virksomheder**. "Har I fået flere ansatte, købt nyt udstyr eller taget nye opgaver ind? En rådgiver gennemgår jeres forsikringer med jer og viser, hvor I eventuelt mangler dækning, og om der er penge at spare." |
| 12 | /privat | **Privatforsikringer \| Bilforsikring, indbo og hus – gratis tjek**. "Gratis forsikringstjek af dine privatforsikringer: bilforsikring, indboforsikring, husforsikring, rejse, ulykke og børn. Sammenlign og spar op til 35 %." | **Privatforsikringer \| Forsikringstjek for dig og din familie**. "Måske er du flyttet, har købt bil eller har fået børn, siden du sidst så på dine forsikringer. En rådgiver gennemgår dem med dig og ser efter huller, overlap og muligheder for at spare." |

### Footer (alle sider)

| # | Nu | Ny tekst |
|---|---|---|
| 13 | Vi sammenligner dine forsikringer, forhandler på dine vegne og finder den rigtige dækning til den rigtige pris. Gratis, uforpligtende og uden binding. | Vi gennemgår dine forsikringer med dig og ser efter huller i dækningen og muligheder for at spare. Uforpligtende og uden binding. |
| 14 | "Tryghed": 100 % gratis gennemgang · Ingen binding · Certificeret forsikringsrådgiver · GDPR-sikker databehandling · SSL-krypteret · Svar inden for 24 timer | Uforpligtende gennemgang · Ingen binding · Personlig rådgiver · Vi behandler dine oplysninger efter GDPR · Krypteret forbindelse · En rådgiver ringer dig op |

### Forsiden og /cases (ikke annoncesider)

| # | Nu | Anbefaling |
|---|---|---|
| 15 | "4,9/5 baseret på 500+ kunder", "500+", "5.000+" | Fjern, indtil der er en kilde, som kan linkes |
| 16 | "Vores kunder sparer i gennemsnit 4.300 kr. om året", "4.300 kr.", "-27 %" | Fjern, eller angiv kilde og periode |
| 17 | Kundecases med navn og beløb (fx "Sparede 11.400 kr. …") | Kun rigtige cases med skriftligt samtykke. Ellers fjernes de |

## 3. Samtykke og politikker

### Hvad der faktisk sker (kontrolleret i koden og testet)

| Kategori | Indlæses/sendes | Uden samtykke |
|---|---|---|
| Nødvendige | Dit cookievalg (`fx_consent`), dine svar i forsikringstjekket, mens fanen er åben (`sessionStorage`), og landingssiden på din henvendelse | – |
| Statistik | Google Tag Manager, Google Analytics og Microsoft Clarity, hvis deres ID er sat (ingen er sat i dag). Vores egen trinstatistik med sessionsnummer | Intet indlæses, intet sessionsnummer, ingen trinhændelser |
| Markedsføring | Meta Pixel og Conversions API (når Pixel-ID og nøgle er sat), LinkedIn (ikke sat). Vores egen kampagnesporing (`utm_*`, `fbclid` …) | Intet indlæses eller gemmes. Leadet gemmes med "Kilde ukendt" |
| Tilbagetrukket | – | Kampagnesporing, sessionsnummer og Metas `_fbp`/`_fbc` slettes. Pixel får "revoke". Ingen Conversions API |

- **Banneret, "Formål og partnere" og cookiepolitikken læser samme liste** (`src/lib/analytics/partners.ts`). Den bygger på de samme ID'er, der styrer, om scripts indlæses (`TagScripts`), så de tre kan ikke vise noget forskelligt.
- **Banneret skriver** "Vi bruger cookies til statistik og annoncer – kun hvis du siger ja." Begge formål er altid aktive via vores egen trinstatistik og kampagnesporing.
- **Rettet i denne omgang:** trinstatistikken oprettede et sessionsnummer og sendte trin, før kunden havde sagt ja til statistik. Det sker nu kun med samtykke, og nummeret slettes, hvis samtykket trækkes tilbage.
- **Begge politiksider viser stadig "Udkast — skal godkendes juridisk".**

### Den præcise ændring i privatlivspolitikken (siden den godkendte mobilversion `614b68b`)

Afsnittet **"Oplysninger om, hvordan du fandt os"**:

```diff
- Hvis du kommer til siden via en annonce eller et link, gemmer vi de kampagneparametre, der står i adressen (fx utm_source, utm_campaign, gclid og fbclid), sammen med hvilken side du landede på, og hvor du kom fra.
- Formålet er at kunne se, hvilke annoncer og sider der er brugbare. Oplysningerne knyttes til din henvendelse, hvis du sender en.
+ Hvis du kommer til siden via en annonce eller et link, og du har accepteret markedsføring i cookievalget, gemmer vi de kampagneparametre, der står i adressen (fx utm_source, utm_campaign, gclid og fbclid), og hvor du kom fra. Uden det samtykke gemmes de ikke, og din henvendelse registreres uden kampagne.
+ Vi registrerer altid, hvilken side på hjemmesiden du startede på, så rådgiveren ved, hvad din henvendelse handler om.
+ Formålet med kampagneparametrene er at kunne se, hvilke annoncer der er brugbare. De knyttes til din henvendelse, hvis du sender en. Trækker du dit samtykke tilbage, slettes de fra din browser.
```

Afsnittet **"Statistik om, hvor langt folk når i forsikringstjekket"**:

```diff
- Vi registrerer, hvilke trin i forsikringstjekket der bliver vist og gennemført. Disse registreringer indeholder ikke navn, telefonnummer eller e-mail — kun et tilfældigt sessionsnummer og hvilket trin der er nået.
+ Hvis du har sagt ja til statistik i cookievalget, registrerer vi, hvilke trin i forsikringstjekket der bliver vist og gennemført. Disse registreringer indeholder ikke navn, telefonnummer eller e-mail — kun et tilfældigt sessionsnummer, som gemmes i din browser, indtil du lukker fanen, og hvilket trin der er nået. Uden det samtykke registreres intet.
```

## 4. Udgivelse

### Ignored Build Step på hjemmesideprojektet `forsikringxperten`

| | Værdi |
|---|---|
| **Nu** (sat 2026-11-30 kl. 22.14 UTC) | `if [ "$VERCEL_ENV" = "production" ]; then echo 'Hjemmeside: ingen produktionsbuild uden ejerens ja'; exit 0; else exit 1; fi` |
| **Før** | Ikke sat, så vidt det kan konstateres. Vercels API viser ikke feltet, men produktionsdeployet ved oprettelsen blev bygget (og fejlede i selve buildet) i stedet for at blive sprunget over. Det sker kun uden et Ignored Build Step, der stopper produktion |
| **Virkning** | Previews bygges som før. Ethvert produktionsbuild springes over, uanset hvilken branch der pushes til |

### Handling ved lancering, i denne rækkefølge, først efter dit ja

1. **Domæne:** Tilføj domænet til hjemmesideprojektet.
2. **Variabler for Production:**
   - `NEXT_PUBLIC_SUPABASE_URL` og `NEXT_PUBLIC_SUPABASE_ANON_KEY` (samme som preview)
   - `NEXT_PUBLIC_SITE_URL=https://<domæne>`
   - `NEXT_PUBLIC_META_PIXEL_ID`
   - `META_CAPI_ACCESS_TOKEN` (Sensitive)
   - `META_TEST_EVENT_CODE` (kun under testen)
3. **Production Branch:** Sæt den til `udgivelse` under Settings → Environments → Production → Branch Tracking.
4. **Ignored Build Step:** Slet feltet under Settings → Git → Ignored Build Step. Bliver det stående, springes også den godkendte produktion over.
5. **Byg:** Udløs produktionsbuildet med "Redeploy" af `udgivelse`, eller et nyt push til `udgivelse`.
6. **Tjek metadata:** `npm run check:metadata -- https://<domæne>` skal vise 0 fund. Lancér ikke annoncer før.

### Version

- `udgivelse` peger på **`f0f68f9`**. Den indeholder den godkendte mobilversion (`614b68b`), samtykkerettelsen (`729620a`) og denne omgangs rettelser.
- Oprettelsen af `udgivelse` udløste ingen deployment.
- Flytningen til `f0f68f9` gav et **preview** (`forsikringxperten-6ocfx70n3`, READY, ikke produktion). Det bekræfter, at `udgivelse` endnu ikke er produktionsbranch.
- Produktionslisten indeholder stadig kun det fejlede deploy fra oprettelsen.
- Previewet af `udgivelse` har ingen Supabase-variabler (de er kun sat for `claude/lead-crm`), så det kan ikke gemme leads. Det er forventet.

## 5. Det mangler fra dig

Gennemgået: `src/config/site.ts`, `src/content/pageCopy.ts`, `docs/copy/arbejdsudkast.md` og dine godkendelser i samtalen. Du har ikke oplyst nogen af disse værdier endnu.

| Oplysning | Står i dag | Modstrid |
|---|---|---|
| Juridisk navn | "Forsikringxperten" (ubekræftet pladsholder) | – |
| CVR | "00000000" | Pladsholder |
| Telefon til "Ring til os" | Siden viser "+45 70 12 34 56". Konfigurationen har "+45 00 00 00 00" | **To forskellige pladsholdere.** Testleadets numre må ikke bruges |
| Kontaktmail | `kontakt@forsikringxperten.dk` | **Domænet er ikke registreret**, så mailen kan ikke modtage post |
| Domæne | Koden: `forsikringxperten.dk`. CRM: `forsikringsxperten.dk` | **Begge er ledige** (Vercels registeropslag) og ingen er knyttet til Vercel |
| Brandets stavemåde | Logo: "ForsikringsXperten". Footer og sidetitler: "Forsikringxperten" | **Modstrid** |
| "Gratis" | Vist som gratis, ikke bekræftet | Gælder det privat, erhverv eller begge, og på hvilke betingelser? |

## 6. Lanceringstest (når du har sagt ja)

1. Du åbner erhvervslinket fra Facebook/Instagram på telefonen uden Vercel-login, accepterer cookies, trykker "Bliv ringet op" og sender én aftalt henvendelse.
2. Jeg finder leadet i rådgiverens kø og kontrollerer telefon, segment, formular og kampagne, og at det er oprettet én gang (databaseopslag og køen). Jeg tjekker også `meta_capi_sent` i Vercels log. Du tjekker Lead i Meta Test Events.
3. Privat: Du åbner privatlinket, trykker "Kun nødvendige" og sender via "Start forsikringstjek". Jeg bekræfter, at leadet er i køen med "Kilde ukendt", og at intet er sendt til Meta.

Jeg skriver bagefter præcist, hvilke kontroller der er gennemført på det offentlige domæne.

Annoncelinks, når domænet kendes:

```text
https://<domæne>/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-erhverv&utm_content=test
https://<domæne>/privat?utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-privat&utm_content=test
```

Opdateret 2026-12-08: bilannoncen (P1, "Betaler du for meget for din bilforsikring?") linker direkte til pristjekket med bil valgt. Siden åbner på bilbeløbet med overskriften "Hvad betaler du for din bilforsikring om året?"; canonical forbliver /privat.

```text
https://<domæne>/privat?forsikring=bil&utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-p1-bil&utm_content=test
```

Bemærk: Knapperne på /, /privat og /erhverv hedder nu "Tjek din årspris" og åbner pristjekket øverst på siden. Testtrinnene ovenfor, der nævner "Start forsikringstjek", gælder nu pristjekkets "Få en rådgiver til at gennemgå min pris" eller "Bliv ringet op"-formularen. Forsikringstjekket (/forsikringstjek) bruges fortsat fra produktsiderne.
