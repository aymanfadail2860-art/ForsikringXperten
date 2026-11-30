# Lead-CRM: overdragelse (2026-11-30)

CRM'et er rådgivernes daglige arbejdsplads. Det er en selvstændig app i `crm/` med eget login, egen navigation og eget Vercel-projekt (`forsikringsxperten-crm`). Hjemmesiden og CRM'et deler kun databasen.

- **Branch:** `claude/lead-crm`, bygget på `claude/forside-konvertering-v2`.
- **CRM:** https://forsikringsxperten-crm-git-claude-lead-crm-skrotnu.vercel.app (CRM-projektets egen adresse for branchen)
- **Hjemmesidens preview på samme branch:** https://forsikringxperten-git-claude-lead-crm-skrotnu.vercel.app
- **Supabase:** projektet "ForsikringsXperten" (`vubsbmyzlpthdruyrjox`). Migrationerne `0003`–`0007` er kørt. De tilføjer kun til databasen, og de eksisterende data er bevaret.

## Sådan hænger det sammen

```
Kunde ─ formular ─► hjemmesiden /api/leads ─► submit_lead()  ─┐
                    (validering, bot-fælde,   (offentlig nøgle) │
                     hastighedsgrænse)                          ▼
                                                     Supabase: leads m.m.
Rådgiver ─ login ─► CRM (crm/) ─► crm_*-funktioner ─────────────┘
                                  (medarbejderens egen session, RLS)
```

**Hjemmesiden**
- Hjemmesiden har kun den offentlige nøgle og ingen service-role-nøgle.
- Den kan kalde præcis én funktion: `submit_lead` (plus en anonym trin-tæller for forsikringstjekket).
- Funktionen læser kun kundens egne felter. Status, rådgiver, noter og roller bliver ikke læst.
- Samtykke, virksomhed, lead, oprettelseshændelse og notifikationsønsker gemmes i én transaktion.
- Samme `submission_id` giver altid samme lead.
- Takbeskeden vises først, når databasen har svaret. Ved fejl bliver indtastningen stående.
- Den gamle `/admin` er fjernet fra hjemmesiden og svarer 404.

**CRM'et**
- Al læsning og skrivning sker gennem `crm_*`-funktioner i databasen, under medarbejderens eget login.
- Siderne spørger databasen, hvem man er (`crm_me`), ved hver forespørgsel.

## Adgangsmodel

| Hvem | Hvad |
|---|---|
| Gæst (offentlig nøgle) | Ingen tabeladgang. Kan kun kalde `submit_lead` og `record_funnel_event` |
| Logget ind, men uden aktiv række i `admin_users` | Intet. Logges ud igen ved login |
| **Rådgiver** | • Fuld adgang til *egne* leads (kontaktdata, noter, historik, møder)<br>• Ser fælleskøen med fornavn, segment, formular, produkter og kampagne, men ikke telefon, e-mail, kommentar eller noter<br>• Kan tage et lead i køen |
| **Administrator** | • Alt, inklusive tildeling, omfordeling, rapport og team<br>• Kan invitere, skifte rolle og deaktivere |

- **Kun via kontrollerede funktioner:** Medarbejdernes session må læse tabellerne, men ikke skrive i dem. Al skrivning sker gennem funktioner, der først tjekker rolle og ejerskab. Det gælder registreringer, møder, vundet/tabt, tildeling og team.
- **Atomisk overtagelse:** Når to rådgivere trykker "Tag lead" samtidig, får kun én leadet. Den anden får at vide, hvem der tog det.
- **Deaktivering virker straks**, også hvis personen stadig er logget ind. Tjekket sker i databasen ved hvert kald.
- **Ingen offentlig sti:** En gættet URL til et lead, man ikke må se, giver "Leadet kan ikke åbnes" og ingen data. `noindex` og `no-store` er kun hygiejne. Adgangen styres af login og database.
- **Service-role-nøglen** findes kun i CRM-projektets server-miljø. Den bruges kun til at oprette inviterede konti og engangslinks.

## Det skal du sætte op

### 1. CRM-projektet i Vercel

Projekt `forsikringsxperten-crm` → Settings → Environment Variables:

| Variabel | Miljø | Status |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Alle | Sat |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Alle | Sat (offentlig nøgle) |
| `SUPABASE_SERVICE_ROLE_KEY` | Production og Preview, type *Sensitive* | **Mangler, du sætter den selv.** Værdien står i Supabase → Project Settings → API keys → `service_role`. Del den ikke i chatten. Kræves kun for invitationer og links til ny adgangskode |

Tryk derefter **Redeploy** på seneste preview.

- **Byggeregel:** CRM-projektet bygger kun fra branch `claude/lead-crm` ("Ignored Build Step").
  - Deploys fra branchen er almindelige previews. Hjemmesidens produktion er uændret, og CRM-projektet har ingen produktionsdeploy.
  - Når CRM'et skal i drift fra hovedbranchen, så ret reglen og giv projektet et eget domæne, fx `crm.forsikringsxperten.dk`.
- **Vercel-beskyttelse:** `*.vercel.app`-adresserne er beskyttet af Vercel-login oven i CRM'ets eget login. Rådgivere uden Vercel-konto skal derfor bruge et eget domæne.

### 2. Hjemmesidens Vercel-projekt

`forsikringxperten` har fået `NEXT_PUBLIC_SUPABASE_URL` og `NEXT_PUBLIC_SUPABASE_ANON_KEY`. De gælder kun **Preview for branch `claude/lead-crm`**, så produktion er uændret.

Når hjemmesiden skal i drift med CRM'et, gør du sådan:
- Sæt de to samme variabler for *Production*.
- Hjemmesiden skal ikke have `SUPABASE_SERVICE_ROLE_KEY`. Fjern den, hvis den nogensinde er sat dér.

### 3. Supabase Auth (anbefalet)

Under Authentication:
- **Sign In / Providers → "Allow new users to sign up": slå fra.** Det er ikke en sikkerhedsbetingelse, fordi en ny konto uden rolle ingen adgang har. Men det holder listen ren.
- **URL Configuration:**
  - Sæt Site URL til CRM'ets adresse.
  - Tilføj `https://forsikringsxperten-crm-*-skrotnu.vercel.app/**` og det kommende CRM-domæne under Redirect URLs.
  - Det er nødvendigt for "Glemt adgangskode?" på loginsiden.
- **Leaked password protection:** slå til (Supabase' sikkerhedsrådgiver anbefaler det).
- **E-mail:** Supabase' indbyggede e-mailtjeneste sender kun til medlemmer af Supabase-organisationen. Invitationer og nye adgangskoder kræver derfor ingen e-mail: administratoren får et engangslink, som sendes til personen.

## Første administratorkonto

**Ejerens konto er klar** (2026-11-30). Kontoen har ejerens e-mail og en aktiv administratorrolle. Adgangskoden blev sat efter ejerens ønske og skal skiftes efter første login: klik på dit navn, eller vælg "Skift adgangskode" i menuen (`/konto`).

**Kendt fejl i Supabase Auth (2026-11-30):**
- **Hvad der fejler:** Links til ny adgangskode og invitationer virker ikke. Tabellen `auth.one_time_tokens` mangler kolonnen `expires_at`, som den kørende Supabase Auth (v2.199.0) bruger. Supabase' logs viser "Database error creating recovery token" og "Database error finding user from email link".
- **Hvad der virker:** Almindeligt login med adgangskode og "Skift adgangskode" inde i CRM'et.
- **Løsning:** Bed Supabase-support om at rette auth-skemaet. Alternativt kan kolonnen tilføjes manuelt, men kun med ejerens godkendelse, fordi tabellen ejes af Supabase.
- **Site URL:** Sæt den til CRM'ets adresse (se "Supabase Auth" ovenfor), så linkene også lander rigtigt, når de virker igen.

**Vercels adgangsskærm er slået fra på CRM-projektet** (2026-11-30). CRM'ets eget medarbejderlogin gælder stadig på alle sider og serverhandlinger.

## Invitere den næste rådgiver

1. Gå til **Team → Inviter en kollega**. Skriv navn og e-mail, og vælg Rådgiver.
2. Tryk **Opret invitation**. Du får et engangslink, som du kopierer og sender til personen.
3. Personen åbner linket, vælger en adgangskode og lander direkte i "Min arbejdsdag".
4. **Deaktiver** på samme side lukker adgangen med det samme.
5. **Lav link til ny adgangskode** hjælper en kollega, der har glemt sin.

## Finde et nyt lead

- **Min arbejdsdag** (første skærm) viser "Nye leads der venter". **Fælles kø** viser dem alle, ældste først.
- Begge sider opdaterer sig selv hvert 20.–30. sekund, så nye henvendelser dukker op uden genindlæsning. Når køen vokser, vises en kort besked.
- Tryk **Tag lead**. Leadet er nu dit og åbnes med telefonnummer, kundens svar, kilde og kampagne.
- Administratoren finder alle leads under **Leads**:
  - Søgning på navn, telefon, e-mail eller virksomhed.
  - Filtre på privat/erhverv, rådgiver, status, formular, kanal, kampagne, dato og næste opfølgning.

## Arbejdsgangen på et lead

| Trin | Sådan |
|---|---|
| Efter en samtale: **Registrér** | Vælg *Talt med kunden*, *Intet svar*, *Kun note*, *Kun opfølgning* eller *Tilbud sendt*. Skriv en kort note. Vælg dag (I dag, I morgen, Onsdag … Fredag) og klokkeslæt, og gem. "Ring fredag kl. 10" er fire tryk på mobilen |
| Opfølgning | Står under "Dagens opkald" på dagen og som rød "Forfalden", når tidspunktet er passeret. Et nyt opkald lukker den gamle opfølgning, medmindre der sættes en ny |
| Møder | Book flere møder pr. kunde, og marker dem bagefter *Afholdt*, *Mødte ikke op* eller *Aflyst*. Møder uden udfald står på arbejdsdagen |
| Pipeline | Ny → Kontakt forsøgt → Kontakt opnået → Møde booket → Møde afholdt → Tilbud sendt → Vundet/Tabt. Status flytter sig selv fremad ved registreringer. Trin kan springes over, og et lead kan genåbnes |
| Vundet | Faktisk årspræmie og provision registreres som to separate beløb i kroner |
| Tabt | Årsag vælges fra en liste |
| Tidligere henvendelser | Henvendelser med samme telefon eller e-mail vises, men lægges ikke sammen. Kollegers leads vises kun med fornavn, status og ansvarlig |
| Beregnerens tal | Vises som "Estimat fra beregneren – ikke et tilbud" |

Alle tider vises i dansk tid, også på tværs af sommer- og vintertid.

## Rapport (administrator)

- **Periode og filtre:** Vælg periode, og filtrer på privat/erhverv, formular, kanal (Meta, Google, Microsoft, anden, ukendt), kampagne (`utm_campaign`, eller "Ukendt kampagne") og rådgiver.
- **Hvad den viser:** leads, kontakt forsøgt, kontaktet, møde afholdt, tilbud sendt, vundet og tabt, tid til første kontaktforsøg (median og gennemsnit) og årspræmie og provision.
- **Unikke leads:** Alt tælles som *unikke leads*. To møder med samme kunde tæller én gang.
- **To grundlag, som siden viser tydeligt:**
  - *Leadets oprettelsesdato:* leads modtaget i perioden, og hvor langt de er nået i dag. Det er her, konvertering giver mening.
  - *Aktivitetens dato:* hvor mange leads der nåede hvert trin i perioden.
- **Pris pr. lead eller kunde** vises ikke, før der findes en registreret annonceudgift.
- **Eksempel:** "Hvor mange erhvervsleads fra Facebook-kampagnen i november endte med et afholdt møde, og hvor mange blev kunder?" Vælg november, Erhverv, Meta og kampagnen. Svaret står i linjerne *Møde afholdt* og *Vundet*.

## Offentlig demo (uden login)

- **Adresse:** https://forsikringsxperten-crm-demo-git-claude-lead-crm-skrotnu.vercel.app/demo
- **Projekt:** et separat Vercel-projekt, `forsikringsxperten-crm-demo`. Det har ingen Vercel-adgangsskærm og kun variablen `CRM_DATA_MODE=demo`.
- **Hvad den er:**
  - Det samme CRM med samme kode, men kørende på en Postgres i serverens hukommelse (PGlite).
  - Databasen bruger de samme migrationer og funktioner som Supabase, men har kun fiktive personer.
  - Den har ingen forbindelse til Supabase. Starter den med Supabase-variabler sat, nægter den at køre.
- **Den besøgendes ændringer:**
  - De gemmes kun i den besøgendes egen browser, som en komprimeret handlingslog i cookies.
  - De afspilles ved hver forespørgsel i en transaktion, der rulles tilbage.
  - Derfor overlever de en genindlæsning på samme enhed. Andre besøgende ser dem aldrig, og intet gemmes på serveren.
  - "Nulstil demo" starter forfra.
- **Slået fra i demoen:** invitationer og links til ny adgangskode.
- **Det rigtige CRM** (`forsikringsxperten-crm`) har ikke demotilstand og kræver fortsat medarbejderlogin på alle sider og serverhandlinger.

**Sådan slår du demoen fra igen** (vælg én af to):
1. **Slet projektet:** Vercel → `forsikringsxperten-crm-demo` → Settings → Advanced → Delete Project. Demoadressen holder op med at virke.
2. **Behold projektet, men stop det:** Fjern variablen `CRM_DATA_MODE` og redeploy. Uden variablen er der intet login og ingen database, så siden viser kun en login-side, der ikke kan bruges.

## Fiktive data

- Personer med e-mail på `example.com` markeres automatisk som **DEMO**. De tælles ikke med i rapporten, medmindre "Medtag demodata" er slået til.
- I den rigtige database er der ingen demodata. Alle verifikationer mod den kørte i transaktioner, der blev rullet tilbage.

## Hvad er verificeret hvor

**Mod den rigtige Supabase-database** (`vubsbmyzlpthdruyrjox`). Det hele kørte i transaktioner, der blev rullet tilbage:
- Migrationerne er anvendt. Funktionerne er identiske med repoet (kontrolleret med checksum).
- `supabase/tests/crm_access.sql` med 50 kontroller:
  - Gæsten kan ikke læse. En konto uden rolle ser intet.
  - Rådgiveren ser kun egne leads, og et kollegas lead kan hverken læses eller skrives.
  - Køen viser kun få felter. Overtagelse giver "taget af …". Direkte skrivning i tabeller afvises.
  - Hele forløbet registreres med medarbejder og tidspunkt. Rapporten tæller unikke leads, og demodata er udeladt.
  - Deaktivering virker straks. Admin kan ikke låse sig selv ude. Læsefunktionerne følger samme regler.
- Hjemmesidens fem formularer, med de nøjagtige data som hjemmesidens egen kode bygger:
  - Fem leads med korrekt kilde, segment, kampagne og indsendelses-id.
  - En gentaget indsendelse gav samme lead.
  - Admin fandt alle fem.
  - En rådgiver tog et lead, satte "fredag kl. 10" (gemt som fredag 10:00 dansk tid), bookede og afholdt et møde, sendte tilbud og vandt med præmie og provision.
  - Rapporten talte det korrekt med Facebook-kampagnefilter.
- Supabase' sikkerhedsrådgiver er gennemgået, og de relevante punkter er rettet i `0007`.

**Lokalt**, mod en lokal Postgres bygget af præcis de samme migrationer (`crm/tests/e2e`, 14 tests):
- Alle CRM-skærme og -handlinger i browseren.
- Den rigtige hjemmeside, med formularer, `/api/leads` og supabase-js, gennem en testbro til databasen.
- Hele vejen fra hjemmesideformular på mobil til vundet kunde.
- Ægte samtidig "Tag lead" fra to browsere.
- Invitation, deaktivering med åben session og tildeling.
- Hjemmesidens egne tests (139 E2E og 72 unit) består.

**Endnu ikke verificeret ende til ende** (det kræver adgang, sessionen ikke har):
- **Supabase Auth' rigtige login, invitationslinks og "Glemt adgangskode":**
  - Lokalt er loginnet emuleret. Resten af koden er den samme.
  - Kræver `SUPABASE_SERVICE_ROLE_KEY` i CRM-projektet og Auth-opsætningen ovenfor.
- **Netværkskaldet fra Vercel-previewet til Supabase:**
  - Dette arbejdsmiljø må ikke kalde Supabase direkte.
  - Previewsiderne er tjekket med GET (login og viderestilling).
  - En formularindsendelse på hjemmesidens preview er det første, du bør prøve.
