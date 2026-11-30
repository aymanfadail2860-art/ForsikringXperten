# Meta-trafik til /erhverv og /privat: status og beslutninger (2026-11-30)

- **Branch:** `claude/lead-crm`. Det er den eneste, hvor hjemmesidens preview har forbindelse til Supabase.
- **Preview:** https://forsikringxperten-git-claude-lead-crm-skrotnu.vercel.app
- **Bemærk:** Previewet kræver Vercel-login (se "Lancering").
- **Prioritet:** /erhverv er første landingsside til Meta. /privat får de samme mobilforbedringer.

## Status

| | /erhverv | /privat |
|---|---|---|
| **Vurdering** | Afventer domæne og produktion. Resten er klar på preview | Afventer det samme. Derudover lover første skærm "4.300 kr." og "gratis", og ingen af delene er dokumenteret |
| Kompakt cookie-banner (godkendt) | Indført | Indført |
| "Start forsikringstjek" og "Bliv ringet op" (godkendt) | Indført | Indført |
| "Trin 1 af X" efter klik (godkendt) | Indført: Trin 1 af 6 | Indført: Trin 1 af 4 |
| Lead → CRM med kampagne | Bevist lokalt | Bevist lokalt |
| Bevist på offentligt domæne | Nej, intet domæne endnu | Nej |

## 1. Godkendte ændringer, indført på preview

### Kompakt cookie-banner (mobil)

- **Samme tekst og samme tre valg** ("Accepter alle", "Kun nødvendige", "Tilpas").
- **Overskriften** "Vi bruger cookies" står først i teksten i stedet for på sin egen linje.
- **Knapperne** ligger på én linje, og "Accepter alle" og "Kun nødvendige" er præcis lige brede.
- **"Tilpas"** viser fortsat de tre kategorier.
- **Fra tabletbredde og op** er banneret uændret.

**Ved 375 × 667 px:**
- Banneret er nu 146 px højt (før ca. 340 px).
- Overskriften er helt synlig, og knappen "Start forsikringstjek" kan læses og trykkes over banneret.
- Bunden af knappen ligger stadig ca. 22 px under banneret.

**Afprøvet:**
- **Accepter alle:** samtykket gemmes, og Meta Pixel indlæses.
- **Kun nødvendige:** intet til Meta, og formularen gemmer stadig leadet (se afsnit 4).

**Beslutning A+B (kræver dit ja), hvis knappen skal være helt fri:**

| Valg | 375 × 667 | 375 × 635 (typisk Facebook/Instagram-browser) |
|---|---|---|
| Som nu (tekst uændret) | Knappen 22 px under banneret | Knappen 58 px under banneret |
| A: kortere bannertekst på mobil | Fri | 20 px under |
| B: 32 px mindre luft over "ERHVERV/PRIVAT" på mobil | Fri | 23 px under |
| **A+B** | **Fri** | **Fri** |

Forslag A er "Vi bruger cookies til statistik og annoncer – kun hvis du siger ja. Læs om cookies". De tre valg er de samme, og den fulde tekst står fortsat under "Tilpas" og i cookiepolitikken.

### Knaptekster

- **/erhverv og /privat:** alle knapper, der åbner spørgeskemaet, hedder "Start forsikringstjek". Det gælder topbjælken, første skærm, sektionen midt på siden, det mørke bånd nederst og bundknappen på mobil.
- **"Bliv ringet op"** fører til kontaktformularen. Den lander nu på selve formularen med "Navn"-feltet på skærmen; før landede den på sektionen over formularen.
- **Uændret:** forsiden, produkt-, guide- og branchesider beholder "Book gratis gennemgang". Kortene på /privat og /erhverv beholder "Få den tjekket gratis" og "Book gennemgang".

### Trintæller

- **Fra /privat eller /erhverv:** første skærm efter klik er "Trin 1 af 4" (privat) eller "Trin 1 af 6" (erhverv). Segmentspørgsmålet vises og tælles ikke.
- **Tilbage:** "Tilbage" stopper ved trin 1, svarene bevares, og en genindlæsning holder trin og tal.
- **Fra forsiden eller /forsikringstjek uden segment:** kunden vælger selv på "Trin 1 af 5". Efter valget skifter tælleren til erhvervsforløbets 7 trin, hvis kunden vælger erhverv. Tilbage til trin 1 bevarer valget.
- **Statistik** bruger fortsat det rå trinnummer, så tidligere rapporter kan sammenlignes.

## 2. Tekstforslag: første skærm (kræver dit ja)

### /erhverv

| | Nuværende | Forslag |
|---|---|---|
| Etiket | ERHVERV | For virksomheder |
| Overskrift | Er virksomheden både overforsikret og underdækket? | Har virksomheden huller i forsikringerne – eller betaler den for meget? |
| Brødtekst | Det er den typiske situation, vi finder. Vi kortlægger jeres reelle risici, forhandler med selskaberne og samler programmet ét sted. Gratis og uforpligtende. | En rådgiver gennemgår jeres policer med jer: Hvad dækker de, hvor er der huller i forhold til jeres drift, og kan I få det samme billigere? I får et klart svar – også hvis det er, at I allerede er godt dækket. |
| Knap | Start forsikringstjek | Start forsikringstjek (uændret) |
| Under knappen | – | 6 korte spørgsmål · ca. 2 minutter · derefter ringer en rådgiver |

### /privat

| | Nuværende | Forslag |
|---|---|---|
| Etiket | PRIVAT | For dig og din familie |
| Overskrift | Dine privatforsikringer – gennemgået gratis | Er du dækket der, hvor det tæller – og betaler du for meget? |
| Brødtekst | Familier, bilister, husejere og lejere sparer i gennemsnit 4.300 kr. om året, når vi gennemgår policerne. Du får bedre dækning – ikke bare en lavere pris. | En rådgiver gennemgår dine forsikringer – bil, hus, indbo, ulykke og rejse – og viser dig, hvor der er huller i dækningen, og om du kan få det samme billigere. Du bestemmer selv, om du vil skifte. |
| Knap | Start forsikringstjek | Start forsikringstjek (uændret) |
| Under knappen | – | 4 korte spørgsmål · ca. 2 minutter · derefter ringer en rådgiver |

## 3. Virksomhedsoplysninger og påstande, der skal bekræftes

| # | Oplysning | Hvor den er synlig |
|---|---|---|
| 1 | **Telefon +45 70 12 34 56** (ligner pladsholder) | **"Ring til os"**: den runde telefonknap i bundbjælken på mobil på alle sider, inkl. /erhverv. Den ringer direkte til `+4570123456`. **Footer** på alle sider |
| 2 | **CVR 00000000** (pladsholder) | **Footer**: "Forsikringxperten. Forsikringsformidling. CVR 00000000." |
| 3 | **Firmanavn og domæne**: footer skriver "Forsikringxperten" og e-mail `kontakt@forsikringxperten.dk`. Logo og CRM skriver "ForsikringsXperten" og "forsikringsxperten.dk" | **Footer**, sidens standard-URL (`forsikringxperten.dk`) |
| 4 | **"Gratis"**: "Gratis og uforpligtende", "100 % gratis", "Gennemgangen er gratis" | **/erhverv** første skærm, båndet nederst og under kontaktformularen. **Footer** (beskrivelse og "100 % gratis gennemgang"). **Linkforhåndsvisningen** på Facebook ("Gratis risikogennemgang for SMV'er") |
| 5 | **"Svar inden for 24 timer"** / "kontakter dig inden for 24 timer på hverdage" | **/erhverv**: båndet nederst og takbeskeden efter "Bliv ringet op". **Footer** ("Tryghed") |
| 6 | **"Certificeret (forsikrings)rådgiver"** | **/erhverv**: takbeskeden efter "Bliv ringet op". **Footer** ("Tryghed") |
| 7 | **"8–35 %" besparelse** | **/erhverv**: båndet nederst. **Linkforhåndsvisningen** på Facebook |
| 8 | **"Typisk besparelse: 12.000–250.000 kr./år"** (9 branchekort) | **/erhverv**: branchekortene |
| 9 | **"GDPR-sikker databehandling"**, **"SSL-krypteret"**, "Data videregives aldrig uden samtykke" | **Footer** ("Tryghed"). Samtykketeksten i formularen |
| 10 | **"i gennemsnit 4.300 kr. om året"**, "spar op til 35 %", produktkortenes besparelser | **/privat** første skærm og kort. Linkforhåndsvisningen |
| 11 | **"4,9/5 baseret på 500+ kunder"**, kundecases (fx Lars, 17.000 kr.) | Kun forsiden (ikke /erhverv eller /privat) |

Annoncetekster i Meta må ikke gentage tal eller garantier fra listen, før de er bekræftet.

## 4. Bevis: fra annonce til CRM (lokalt, 2026-11-30)

Testen brugte den rigtige hjemmesidekode og den rigtige `/api/leads`. En testbro skrev til en lokal Postgres med de samme migrationer som Supabase, og leads blev fulgt videre ind i CRM'et. Meta blev erstattet af en lokal opsamler.

| Rejse (iPhone, kampagnelink) | Resultat |
|---|---|
| /erhverv → "Bliv ringet op" → formular, cookies accepteret, dobbelttryk | Lander på formularen · **1 lead** · erhverv · `ring_op_erhverv` · facebook / `test-erhverv-meta` · fbclid gemt · Pixel og CAPI `Lead` én gang med samme event-ID |
| /erhverv → "Start forsikringstjek", første afsendelse fejler | "Trin 1 af 6" · "Hvilken virksomhed drejer det sig om?" · fejl vises, intet `Lead` før succes · **1 lead** · `forsikringstjek` · test-erhverv-meta |
| /privat → "Bliv ringet op", første afsendelse fejler | Fejl vises, navn og e-mail bevaret · **1 lead** · `ring_op_privat` · test-privat-meta |
| /privat → "Start forsikringstjek", **cookies afvist** | "Trin 1 af 4" · **1 lead** · `forsikringstjek` · test-privat-meta · **intet til Meta** |
| CRM som rådgiver | Alle fire i fælleskøen. Leadsiden viser telefon "71 45 17 61", e-mail, virksomhed, segment "Erhverv", formular "/erhverv – Bliv ringet op", kampagne og "Meta (Facebook/Instagram)" |
| CRM uden login (deployet preview) | `/koe` viser "Log ind". CRM'et kræver fortsat medarbejderlogin |

Ingen kontaktoplysninger blev sendt til Meta, hverken i Pixel, CAPI eller URL'er.

## 5. Lancering

### Hvilken version bliver udgivet?

- **Seneste produktionsdeployment:** Hjemmesideprojektet `forsikringxperten` har én, og den er **fejlet** (build-fejl ved oprettelsen, fra `claude/forside-konvertering-v2`). Der er ingen fungerende produktion i dag.
- **Standardbranch:** Repoets standardbranch er `claude/forsikringxperten-platform-gc54f6` (15. aug.). Den er en **separat, ældre historik**: uden det nye design, uden leadforbindelsen til CRM'et og uden Meta-målingen.
- **Produktionsbranch:** Senere push til `claude/forside-konvertering-v2` er bygget som preview, så den er ikke produktionsbranch. Produktionsbranchen er derfor sandsynligvis repoets standardbranch. Vercels API viser ikke indstillingen direkte; den står under Settings → Git i projektet.
- **Anbefaling:** Udgiv **præcis den preview-deployment, du har godkendt**, med "Promote to Production" i Vercel. Den bygges så igen med produktionens variabler. Alternativt kan du sætte produktionsbranch til `claude/lead-crm`. Udgiv ikke ved at pushe til standardbranchen.
- **Version til godkendelse:** commit `6d91349` på `claude/lead-crm` (eller den, der er nyest, når du siger ja).

### Miljøvariabler, hjemmesideprojektet mangler for Production

| Variabel | Hemmelig | Formål | Status i dag |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Nej | Gem leads | Kun preview for `claude/lead-crm` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Nej (offentlig nøgle) | Gem leads | Kun preview for `claude/lead-crm` |
| `NEXT_PUBLIC_SITE_URL` | Nej | Korrekte links og linkforhåndsvisning, fx `https://<domæne>` | Mangler (koden bruger ellers `https://forsikringxperten.dk`) |
| `NEXT_PUBLIC_META_PIXEL_ID` | Nej | Meta Pixel | Mangler |
| `META_CAPI_ACCESS_TOKEN` | **Ja**, typen *Sensitive* | Conversions API | Mangler |
| `META_TEST_EVENT_CODE` | Nej | Kun under test i Test Events. Fjernes bagefter | Mangler |

- **Ikke nødvendigt:** Hjemmesiden skal **ikke** have `SUPABASE_SERVICE_ROLE_KEY`.
- **CRM-projektet** (`forsikringsxperten-crm`) har allerede Supabase-variablerne for alle miljøer og kræver medarbejderlogin.

### Offentlig adgang

- Hjemmesideprojektet har Vercel-login på alt **undtagen eget domæne**. Et eget domæne åbnes derfor direkte fra Facebook og Instagram, mens `*.vercel.app` fortsat kræver login.
- CRM'et er et separat projekt med eget login.

### Annoncelinks (færdige, når domænet er kendt)

```text
https://<domæne>/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=erhverv-test&utm_content=annonce-a
https://<domæne>/privat?utm_source=facebook&utm_medium=paid_social&utm_campaign=privat-test&utm_content=annonce-a
```

I Metas felt "URL-parametre" kan i stedet bruges:

```text
utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}
```

### Telefontest, når domæne og produktion er godkendt

Den test, du skal tage på telefonen, er én handling pr. side:

1. **/erhverv:** Åbn `https://<domæne>/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-erhverv` fra Facebook eller Instagram.
   - Tryk **Accepter alle**.
   - Tryk **Bliv ringet op**, og send formularen med navnet "Lanceringstest Erhverv" og dit eget nummer.
2. **/privat:** Åbn `https://<domæne>/privat?utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-privat`.
   - Tryk **Kun nødvendige**.
   - Tryk **Start forsikringstjek**, gå spørgeskemaet igennem, og send med navnet "Lanceringstest Privat".

Bagefter kontrollerer jeg i databasen og CRM'et:
- telefonnummer, segment, formular, kampagne og kanal på begge leads,
- at /erhverv-leadet har ét `Lead` i Meta Test Events, med browser og server deduplikeret,
- at /privat-leadet er gemt uden noget i Test Events.

## Beslutninger, der kræver dit ja

1. Banner A+B (kortere bannertekst på mobil og mindre luft over overskriften), så hovedknappen er helt fri.
2. Ny overskrift og brødtekst på /erhverv og /privat (afsnit 2).
3. Påstande og virksomhedsoplysninger (afsnit 3): bekræft, ret eller fjern hver enkelt. Mindst telefon, CVR, firmanavn og domæne skal være rigtige før annoncering.
4. Domænet.
5. Produktion: variablerne ovenfor, og at præcis den godkendte preview-deployment udgives.
6. Pixel-ID og CAPI-nøgle. Du sætter nøglen selv i Vercel.
7. Annoncebudget for en lille test af /erhverv.
