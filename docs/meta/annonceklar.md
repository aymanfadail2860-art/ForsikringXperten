# Meta-lancering af /erhverv og /privat (opdateret 2026-11-30)

- **Branch:** `claude/lead-crm`
- **Preview:** https://forsikringxperten-git-claude-lead-crm-skrotnu.vercel.app. Kræver Vercel-login.
- **Prioritet:** /erhverv først.

## Status

| | /erhverv | /privat |
|---|---|---|
| Hele "Start forsikringstjek" synlig ved 375 × 635 med banneret åbent | Ja, 51 px luft | Ja, 25 px luft |
| Godkendt første skærm | Indført | Indført |
| Lead → CRM med segment, formular og kampagne | Bevist lokalt | Bevist lokalt |
| Kampagnesporing kun med samtykke (intet valg / "Kun nødvendige" / tilbagetrukket) | Bevist lokalt | Bevist lokalt |
| Kontroller på det offentlige domæne | **Ingen endnu**: intet domæne og ingen produktion | **Ingen endnu** |

## Indført på preview

1. **Første skærm (godkendt tekst)**
   - **/erhverv:**
     - Overskrift: "Passer jeres forsikringer stadig til det arbejde, I laver i dag?"
     - Brødtekst: "Har I fået flere ansatte, købt nyt udstyr eller taget nye opgaver ind? En rådgiver gennemgår jeres forsikringer med jer og viser, hvor I eventuelt mangler dækning, og om der er penge at spare."
     - Under knappen: "Svar på spørgsmål om virksomheden. Derefter ringer en rådgiver jer op."
   - **/privat:**
     - Overskrift: "Hvad betaler du for dine forsikringer – og hvordan er du dækket?"
     - Brødtekst: "Måske er du flyttet, har købt bil eller har fået børn, siden du sidst så på dine forsikringer. En rådgiver gennemgår dem med dig og ser efter huller, overlap og muligheder for at spare. Du bestemmer selv, om du vil ændre noget."
     - Under knappen: "Svar på spørgsmål om dine forsikringer. Derefter ringer en rådgiver dig op."
   - **Uden tidsangivelse.** Den kommer først, når vi har tal fra faktiske gennemførelser.
2. **Mobil (godkendt):**
   - mindre luft over "ERHVERV/PRIVAT",
   - overskrift 30 px og brødtekst 16 px med 8 px mindre luft.
   - Tablet og computer er uændret.
3. **Cookie-banner:**
   - **Kort tekst:** "**Vi bruger cookies** til … – kun hvis du siger ja." Formålet (statistik og/eller annoncer) skrives ud fra de værktøjer, der faktisk er slået til i Vercel. Med kun Meta Pixel står der "til annoncer".
   - **Formål og partnere:** linket "Formål og partnere" åbner samme panel som "Tilpas". Der står formålet for hver kategori og de partnere, der faktisk er aktive, fx "Meta Pixel og Conversions API (Meta Platforms Ireland)". Panelet linker også til cookiepolitikken.
   - **Valgene er de samme tre:** "Accepter alle", "Kun nødvendige" og "Tilpas". Accept og afvisning er lige store og står side om side.
   - **Rettet:** i "Tilpas" var statistik og markedsføring sat til på forhånd, og det er ikke gyldigt samtykke. De starter nu tomme, så "Gem mit valg" uden flueben betyder "kun nødvendige".

## Det skal du tage stilling til

### A. Udfyldningsliste

| Oplysning | Står i dag | Hvor det er synligt | Dit svar |
|---|---|---|---|
| Officielt navn (juridisk enhed) | Ikke angivet. Footer: "Forsikringxperten" | Footer på alle sider, privatlivspolitik | |
| Brandets stavemåde | Logo: "ForsikringsXperten". Footer og sidetitler: "Forsikringxperten" | Logo, footer, browserfane og Facebook-linkforhåndsvisning ("… \| Forsikringxperten") | |
| CVR | "CVR 00000000" (pladsholder) | Footer på alle sider | |
| Telefon | "+45 70 12 34 56" (ligner pladsholder) | **"Ring til os"** (den runde telefonknap i bundbjælken på mobil på alle sider, inkl. /erhverv; den ringer direkte op) og footer | |
| Kontaktmail | `kontakt@forsikringxperten.dk` | Footer | |
| Domæne | Koden bruger `forsikringxperten.dk`. CRM'et skriver `forsikringsxperten.dk` | Annoncelinks, links i linkforhåndsvisningen, footer-mail | |
| Er gennemgangen gratis? | Står som gratis mange steder, men er ikke bekræftet | Se "Gratis" i tabel B | Ja / Nej |

### B. Løfter og påstande: nuværende formulering og neutralt alternativ

Vælg for hver: **behold** (hvis dokumenteret), **neutral** eller **fjern**.

**Svartid**

| Nuværende | Hvor | Neutralt alternativ |
|---|---|---|
| "Svar inden for 24 timer" | Footer ("Tryghed"). Båndet nederst på /erhverv og /privat | "En rådgiver ringer dig op" |
| "En certificeret rådgiver kontakter dig inden for 24 timer på hverdage. Du er ikke bundet til noget." | **Takbesked** efter "Bliv ringet op" på /erhverv, /privat og forsiden | "En rådgiver ringer dig op på det nummer, du har oplyst. Du er ikke bundet til noget." |
| "Svar på 24 timer – Vi vender tilbage samme eller næste hverdag." og "Vi ringer inden for 24 timer på hverdage" | Forsiden | "Vi ringer dig op – du vælger selv, hvad der skal ske" |
| "Udfyld på 30 sekunder – vi ringer dig op og gennemgår dine forsikringer gratis." | Øverst i alle "Bliv ringet op"-formularer (også /erhverv) | "Udfyld formularen, så ringer en rådgiver dig op." |

**Certificering**

| Nuværende | Hvor | Neutralt alternativ |
|---|---|---|
| "Certificeret forsikringsrådgiver" | Footer ("Tryghed") | "Personlig rådgiver". Eller, hvis det er rigtigt: "Registreret forsikringsformidler hos Finanstilsynet" |
| "En certificeret rådgiver …" | Takbeskeden (se ovenfor) | "En rådgiver …" |
| "Certificeret rådgiver – Registreret forsikringsformidler.", "Vi er registrerede forsikringsformidlere …", "En certificeret rådgiver gennemgår …", billed-alt "Certificeret forsikringsrådgiver" | Forsiden | Samme mønster: "rådgiver" uden "certificeret". Registrering kun med registreringsnummer |

**Besparelser**

| Nuværende | Hvor | Neutralt alternativ |
|---|---|---|
| "Gennemsnitlig erhvervsbesparelse er 8-35 % af præmien. Gennemgangen er gratis." | /erhverv, båndet nederst | "Vi undersøger, om I kan få den samme dækning billigere." |
| **Branchekort:** "Besparelse: Typisk besparelse: 12.000–48.000 kr./år" … "35.000–250.000 kr./år" (9 kort) | /erhverv | "Besparelse: Vi regner på det i gennemgangen." Eller fjern linjen |
| "Typisk besparelse: 1.200–4.800 kr./år" … (9 kort) | /privat | Som ovenfor |
| "Vores kunder sparer i gennemsnit 4.300 kr. om året", "4.300 kr. Gennemsnitlig årlig besparelse", "-27 %" | Forsiden | Fjern tallene, eller angiv kilde og periode |

**Ratings og cases**

| Nuværende | Hvor | Neutralt alternativ |
|---|---|---|
| "4,9/5 baseret på 500+ kunder", "500+", "5.000+" | Forsiden | Fjern. Eller link til den rigtige kilde (fx Trustpilot) med antal anmeldelser |
| Kundecases med navn og beløb (fx "Sparede 11.400 kr. …", "Nordvest Byg 48.600 kr./år") | Forsiden og /cases | Kun rigtige cases med kundens skriftlige samtykke. Ellers "Typiske fund" uden navne og beløb |

**"Gratis"** (afhænger af dit svar i A)

| Nuværende | Hvor | Hvis ikke gratis |
|---|---|---|
| "100 % gratis · Ingen binding · Ingen salgspres" | Under send-knappen i alle "Bliv ringet op"-formularer (også /erhverv) | "Ingen binding" |
| "100 % gratis og uforpligtende" | Båndet nederst på /erhverv og /privat | "Uforpligtende" |
| "Gratis, uforpligtende og uden binding." og "100 % gratis gennemgang" | Footer | "Uforpligtende og uden binding." |
| "Få den tjekket gratis" og "Book gratis gennemgang" | Kort på /privat, forsiden | "Få den tjekket" og "Book gennemgang" |

**Takbeskeder**

| Nuværende | Hvor | Forslag |
|---|---|---|
| "Tak for din henvendelse" + takbeskeden med certificering og 24 timer | Efter "Bliv ringet op" | Se Svartid ovenfor |
| "Tak — vi har modtaget dit forsikringstjek" + "Vi ringer dig op på det nummer, du har oplyst." | Efter forsikringstjekket | Ingen ændring nødvendig (ingen løfter) |

**Facebooks linkforhåndsvisning** (titel og beskrivelse, når linket deles; der er **intet billede** i dag)

| Side | Nuværende | Neutralt alternativ (bygger på den godkendte første skærm) |
|---|---|---|
| /erhverv | **Erhvervsforsikring \| Gratis risikogennemgang for SMV'er**. "Erhvervsforsikring til SMV'er, håndværkere, transport, landbrug, produktion og ejendomsselskaber. Gratis risikogennemgang – typisk 8-35 % besparelse." | **Erhvervsforsikring \| Forsikringstjek for virksomheder**. "Passer jeres forsikringer stadig til det arbejde, I laver i dag? En rådgiver gennemgår dem med jer og viser, hvor I eventuelt mangler dækning, og om der er penge at spare." |
| /privat | **Privatforsikringer \| Bilforsikring, indbo og hus – gratis tjek**. "Gratis forsikringstjek af dine privatforsikringer: bilforsikring, indboforsikring, husforsikring, rejse, ulykke og børn. Sammenlign og spar op til 35 %." | **Privatforsikringer \| Forsikringstjek for dig og din familie**. "Hvad betaler du for dine forsikringer – og hvordan er du dækket? En rådgiver gennemgår dem med dig og ser efter huller, overlap og muligheder for at spare." |
| Billede | Intet | Vælg ét billede (fx logo på navy) |

I en betalt annonce bestemmer du selv overskrift, tekst og billede i Meta. Linkforhåndsvisningen ses især, når linket deles.

### C. Afklaret siden sidst

1. **Kampagnesporing kun med samtykke** (indført i `729620a`):
   - `utm_*`, `fbclid`, `gclid`, `msclkid` og henvisning gemmes først i browseren efter accept af markedsføring.
   - **Før et valg og ved "Kun nødvendige"** bliver leadet gemt med kontaktoplysninger, segment, formular og landingsside, men med kampagnen som ukendt. I CRM'et vises det som "Kilde ukendt".
   - **Ved tilbagetrukket samtykke** slettes den gemte kampagnesporing og Metas cookies `_fbp`/`_fbc`, Pixel får besked om at stoppe, og der sendes ingen Conversions API-hændelse.
   - **Serveren** fjerner desuden kampagnefelter fra leads uden samtykke.
2. **Cookiepolitikken** viser nu de tjenester, der faktisk er slået til, med formål, modtager og lagring. Den bygger på samme liste som banneret. Privatlivspolitikken er rettet, så den passer til samtykkereglen.
   - Begge sider viser stadig "Udkast — skal godkendes juridisk".

## Udgivelse

### Produktionsbranch og beskyttelse

- **Hvad jeg kan se:**
  - Hjemmesideprojektets eneste produktionsdeployment er fejlet (oprettelsen, fra `claude/forside-konvertering-v2`).
  - Push til `claude/forside-konvertering-v2` og `claude/lead-crm` bygges som preview.
  - Repoets standardbranch `claude/forsikringxperten-platform-gc54f6` er en ældre, separat version uden leadforbindelse og Meta-måling. Den er aldrig deployet.
- **Hvad jeg ikke kan se:** Vercels API giver mig ikke adgang til indstillingen "Production Branch". Den står i Vercel under **forsikringxperten → Settings → Environments → Production → Branch Tracking**.
- **Beskyttelse (indført 2026-11-30):** Hjemmesideprojektet har nu et "Ignored Build Step", der springer **alle** produktionsbuilds over:

  ```text
  if [ "$VERCEL_ENV" = "production" ]; then exit 0; else exit 1; fi
  ```

  Intet push kan derfor udgive produktion, heller ikke et push til den gamle standardbranch. Previews bygges som før. Ved godkendt lancering fjernes linjen igen (Settings → Git → Ignored Build Step), ellers bliver også den godkendte produktion sprunget over.
- **Branchen `udgivelse`** er oprettet på `729620a`. Oprettelsen udløste ingen deployment, hverken preview eller produktion. Produktionslisten er uændret: kun den gamle, fejlede oprettelse. `udgivelse` er endnu **ikke** produktionsbranch.
- **Ved lancering (kræver dit ja):**
  1. Sæt "Production Branch" til `udgivelse`.
  2. Sæt produktionsvariablerne.
  3. Fjern beskyttelsen.
  4. Udgiv `udgivelse`.

  Fremover flytter jeg kun `udgivelse` efter dit ja. Brug ikke `claude/lead-crm` som produktionsbranch.

### Commit, der skal udgives

**`729620a`.** Den indeholder den godkendte mobilversion (`614b68b`) og samtykkerettelsen.

`61deb2c` lå mellem dem og ændrede kun `docs/meta/annonceklar.md`, ikke siden.

### Produktionsvariabler (navne, ingen værdier)

Sættes i hjemmesideprojektet `forsikringxperten` for **Production**, **før** produktionen bygges. `NEXT_PUBLIC_*` bliver bagt ind ved build.

| Variabel | Hemmelig | Værdi |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Nej | Samme som preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Nej (offentlig nøgle) | Samme som preview |
| `NEXT_PUBLIC_SITE_URL` | Nej | `https://<domæne>` |
| `NEXT_PUBLIC_META_PIXEL_ID` | Nej | Pixel-ID fra Events Manager |
| `META_CAPI_ACCESS_TOKEN` | **Ja**, typen *Sensitive* | Conversions API-nøgle, sættes af dig |
| `META_TEST_EVENT_CODE` | Nej | Kun under lanceringstesten. Fjernes bagefter |

- **Ikke nødvendigt:** Hjemmesiden skal **ikke** have `SUPABASE_SERVICE_ROLE_KEY`.
- **Domæne:** Tilføj domænet til projektet. Projektet har Vercel-login på alt undtagen eget domæne, så domænet bliver offentligt, mens `*.vercel.app` forbliver lukket.
- **CRM'et** er et separat projekt og kræver fortsat medarbejderlogin. Kontrolleret: `/koe` viser "Log ind".

## Lanceringstest (efter dit ja til domæne og produktion)

**Annoncelinks**, når domænet er kendt:

```text
https://<domæne>/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-erhverv&utm_content=test
https://<domæne>/privat?utm_source=facebook&utm_medium=paid_social&utm_campaign=lanceringstest-privat&utm_content=test
```

Mit arbejdsmiljø kan ikke åbne offentlige sider i en browser, så de to handlinger på telefonen er dine.

**Inden testen:** Log ud af Vercel på telefonen, eller brug et privat vindue.

1. **/erhverv:** Åbn erhvervslinket.
   - Tryk **Accepter alle**.
   - Tryk **Bliv ringet op**, og send med navnet "Lanceringstest Erhverv", virksomhed "Test ApS" og et nummer, du kan tage.
2. **/privat:** Åbn privatlinket.
   - Tryk **Kun nødvendige**.
   - Tryk **Start forsikringstjek**, svar på spørgsmålene, og send med navnet "Lanceringstest Privat".

**Det kontrollerer jeg bagefter**, og jeg skriver præcist, hvad der er gennemført:

| Kontrol | Hvordan |
|---|---|
| Siden åbner uden Vercel-login | Din telefon og domænets svar |
| Leadet findes med telefon, segment, formular, kampagne og kanal | Opslag i databasen, og leadet i CRM-køen |
| Rådgiveren kan ringe op | Leadsiden i CRM'et viser "Ring …" med nummeret. Du eller en rådgiver trykker |
| Ét `Lead` fra browser og server med samme event-ID (erhverv) | Serverloggen i Vercel (`meta_capi_sent` med event-ID). Du ser "Deduplikeret" i Meta Test Events, fordi jeg ikke har adgang til Meta |
| Intet til Meta ved afviste cookies, men leadet er gemt (privat) | Ingen `meta_capi_sent` for leadet. Leadet findes i CRM'et |

## Bevis indtil nu (lokalt, med den rigtige kode)

Fire rejser fra iPhone med kampagnelink gav hver præcis ét lead med rigtigt segment, formular og kampagne:
- /erhverv → "Bliv ringet op", accepteret, dobbelttryk.
- /erhverv → "Start forsikringstjek" → "Trin 1 af 6", første afsendelse fejler.
- /privat → "Bliv ringet op", første afsendelse fejler.
- /privat → "Start forsikringstjek", afvist.

Pixel og CAPI sendte `Lead` én gang med samme event-ID og uden kontaktoplysninger, og intet ved afvisning. I CRM-køen stod leadet som "Meta (Facebook/Instagram) · test-erhverv-meta", og leadsiden viste "Ring 71 45 17 61".
