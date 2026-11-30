# Overdragelse — forside og landingssider

Kort status til næste session.

## Arbejdsaftale med ejeren (gælder fra 2026-11-29)

- **Lovable-versionen er originalen:** https://forsikring-savings-guide.lovable.app
- **Ingen indholdsændring uden ja.** Copy, tal, løfter, billeder og sektioner må udfordres, men ikke fjernes, skjules, flyttes eller omskrives uden ejerens udtrykkelige ja. Det gælder også feature flags og konfiguration, der gør indhold usynligt.
- **Sådan fremlægges et forslag:** det eksisterende element, begrundelsen og det konkrete forslag. Vent derefter på ja.
- **Dokumentationsspørgsmål** samles i `docs/copy/arbejdsudkast.md`, så ejeren kan tage stilling før offentliggørelse.
- **Gennemsyn, ikke produktion:** Versionen på branchen er til gennemsyn og sættes ikke i produktion.

## Hvor

- **Repo og branch:** `aymanfadail2860-art/ForsikringXperten`, branch `claude/forside-konvertering-v2`.
- **Preview:** https://forsikringxperten-git-claude-forside-konvertering-v2-skrotnu.vercel.app
  (Vercel-projekt `forsikringxperten`, team `Skrotnu`). Brandnavnet er ForsikringsXperten.
- **Push:** Pushes fra klonen `/home/user/forsikringxperten`. Arbejdskopien `/home/user/ForsikringXperten` har `node_modules`.
- **Netværk:** Lovable-domænet er tilladt i Default-miljøet. Originalens kode kan hentes fra `/assets/*.js` på domænet.

## Hvad siden er nu

Lovable-originalen er gendannet i sin helhed. Tekster og data er hentet fra originalens publicerede kildekode.

| Side | Indhold |
|---|---|
| `/` | Hero (badge 4,9/5, lead med 4.300 kr., kort med counter, -27 %, tiles, badges og rådgiverfoto), tal-bånd og navnebånd, "Sådan fungerer det", beregneren (`#beregner`), "Rådgivning du kan stole på", "Vi rådgiver privat og erhverv", "Kunder der allerede sparer" (`#kundehistorier`: 3 citater og 3 cases), "Bliv ringet op af en ekspert" (`#ring-op`, formular) og CTA-bånd |
| `/forside-b` | Samme side med en anden overskrift (A/B) |
| `/privat` | Originalens `/privatforsikringer`: hero, 9 kort med "Typisk besparelse", "De fem huller vi oftest finder" med formular og bånd |
| `/erhverv` | Originalens `/erhvervsforsikringer`: hero, 9 brancher med besparelse, 5 trin med formular og bånd med 8-35 % |

**Fælles elementer:**
- Topbar: Privat, Erhverv, Beregn besparelse, Kundehistorier, Blog og Om os.
- Footer: "Sider" og "Tryghed", telefon, e-mail og CVR-linjen.
- Mobilens bundbjælke med ring-knap.

**Indstillinger:**
- "Gratis" har to separate felter i `src/config/site.ts`:
  - **Status:** `businessModel.reviewIsFree` er *ikke* bekræftet og afventer ejeren.
  - **Visning:** `contentReview.showFreeWording: true` viser originalens "gratis" på previewet.
  - Kode, der viser tekst, bruger `showFreeWording`. Kode, der skal udtrykke en bekræftet kendsgerning, bruger `reviewIsDocumentedFree`.
- Knapfarven er originalens `#fa6e1d`.

**Bevidste afvigelser:** Links følger projektets ruter. Booking-knapperne går ind i forsikringstjekket med segmentet valgt på `/privat` og `/erhverv`. Den fulde tabel står i `docs/copy/arbejdsudkast.md`.

## Henvendelser: alle veje ender i `/api/leads` (godkendt 2026-11-29)

| Vej | Side | `form_source` | Segment (`lead_type`) |
|---|---|---|---|
| Spørgeflowet | `/forsikringstjek` (fra alle "Book gratis …"-knapper) | `forsikringstjek` | Kundens valg (privat/erhverv) |
| "Bliv ringet op af en ekspert" | `/` (`#ring-op`) | `ring_op_forside` | Kundens svar på "Gælder det dig privat eller din virksomhed?". Begge valg starter umarkerede, og et svar er påkrævet |
| "Få dine privatforsikringer tjekket" | `/privat` (`#ring-op`) | `ring_op_privat` | `privat` |
| "Få en erhvervsgennemgang" | `/erhverv` (`#ring-op`) | `ring_op_erhverv` | `erhverv`, med firmanavn i `companies` |
| "Få din præcise besparelse" | `/#beregner` | `beregner` | Beregnerens valg. Svar og vist estimat står i kommentaren |

- **Tak først efter gemt:** Takbeskeden vises kun, når serveren svarer `ok`, og det svarer den først, når leadet er gemt.
- **Ved fejl:** kort besked. Felterne bevares, og den besøgende kan prøve igen.
- **Dobbelttryk:** Hver indsendelse har et `submissionId`, der genbruges ved genforsøg. `leads.submission_id` er unik, så et dobbelttryk eller et genforsøg finder det eksisterende lead.
- **Kampagnedata:** UTM-parametre gemmes for alle veje.
- **Hvor rådgiveren finder leadet:** `/admin/leads`. Listen viser segment og formular, og detaljesiden viser "Formular" under "Hvor kommer leadet fra?".
- **Filer:**
  - `src/app/api/leads/route.ts`
  - `src/services/crm/leadRepository.ts` (`createCallbackLead`)
  - `src/lib/validation/lead.ts` (`callbackLeadSchema`)
  - `src/lib/leads/formSource.ts`
  - `src/components/marketing/original/LeadForm.tsx`
  - `supabase/migrations/0003_lead_form_source_and_submission_id.sql`

### Det kræver Supabase på previewet (ikke sat op endnu)

Vercel-projektet `forsikringxperten` har i dag ingen miljøvariabler. Supabase-projektet "ForsikringsXperten" (ref `vubsbmyzlpthdruyrjox`) er sat på pause. Indtil begge dele er på plads, svarer `/api/leads` 503, og formularerne viser fejlbeskeden.

1. **Genstart Supabase-projektet**, eller vælg et separat testprojekt.
2. **Kør migrationerne** `0001_init.sql`, `0002_rls.sql` og `0003_lead_form_source_and_submission_id.sql`, i den rækkefølge (SQL-editoren eller `supabase db push`).
3. **Sæt variablerne i Vercel:** `forsikringxperten` → Settings → Environment Variables, miljø *Preview* (eventuelt kun branch `claude/forside-konvertering-v2`).
   - `NEXT_PUBLIC_SUPABASE_URL` er projektets API-URL.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` er den offentlige anon/publishable-nøgle.
   - `SUPABASE_SERVICE_ROLE_KEY` er hemmelig og må kun stå i Vercel. Del den ikke.
4. **Opret en rådgiver:** Authentication → Users, derefter en række i `admin_users` (se README "Admin access").
5. **Byg previewet igen** (Redeploy), så variablerne kommer med.

## Visuel identitet (2026-11-30)

Logo og farver er skiftet til ForsikringsXpertens egne. Tekst, rækkefølge, struktur, beregner, cases, navigation, segmentvalg og formularer er uændrede.

**Logo** (`src/components/layout/Logo.tsx`): filerne er klippet ud af originalens egne elementer, intet er tegnet om.

| Fil | Indhold | Bruges i |
|---|---|---|
| `public/brand/forsikringsxperten-skjold.png` | Skjold og X | Topbaren, ved siden af ordmærket |
| `public/brand/forsikringsxperten-ordmaerke.png` | Ordmærket | Topbaren |
| `public/brand/forsikringsxperten-logo.png` | Stablet som originalen, uden cirkel og tagline | Footeren |
| `src/app/icon.png`, `src/app/apple-icon.png` | Skjold og X | Favicon og hjemmeskærmsikon |

I topbaren er skjoldet 34 px højt på mobil og 38 px på desktop. Ordmærket er 17 og 20 px højt, og headeren er stadig 64 px.

**Farver.** Alle tokens ligger i `@theme` i `src/app/globals.css`.

| Rolle | Værdi | Kontrast |
|---|---|---|
| Overskrifter, mørk tekst og mørke flader (`navy`, `ink-900`) | `#011831` | |
| Primærknapper, aktive valg og progress (`accent-600`) | `#3AAC3E` med navy tekst | 6,1:1 |
| Hover og active (`accent-hover`) | `#349B38` med navy tekst | 5,0:1 |
| Grøn tekst og links på lys baggrund (`accent-700`) | `#287A2B` | 5,2:1 |
| Fokus på felter, knapper og links | Navy outline eller ring | |
| Fejl (`danger-500`) | `#C62828` | 5,6:1 |

- Fejlrøden ligger bevidst langt fra den grønne.
- Hvid tekst på `#3AAC3E` giver kun 2,9:1, så den bruges ikke.

## Filer

- **Tekst og data:** `src/content/pageCopy.ts`. Fotoet ligger i `public/images/hero-advisor.jpg`.
- **Komponenter:** `src/components/marketing/FrontPage.tsx`, `SegmentPages.tsx`, `LandingParts.tsx` og `FunnelLinks.tsx`.
- **Originalens komponenter:** `original/` med `LeadForm`, `SavingsCalculator`, `Counter`, `Reveal` og `Icons`.
- **Fælles:** `globals.css` (farver, glass-card, reveal, float), `Header.tsx`, `Footer.tsx`, `StickyMobileCta.tsx`, `config/navigation.ts`, `config/cta.ts` og `config/site.ts`.

## Tracking (`cta_click.cta_location`)

| Placering | Hvad |
|---|---|
| `hero` | Forsidens hero-knapper, "Rådgivning"-knapper og "Se alle kundehistorier" |
| `process` | Knappen under "Sådan fungerer det" |
| `hero_starter` | Segmentkort til `/privat` og `/erhverv` |
| `segment_hero`, `segment_card`, `segment_offer` | Landingssiderne |
| `footer_cta` | Forsidens CTA-bånd |
| `sticky_mobile`, `header` | Uændret |

## Verificeret (lokalt, produktionsbuild, Chromium)

- typecheck og lint: rene
- vitest: 68/68
- Playwright: 129 bestået, 9 sprunget over (de gælder kun det andet projekt, desktop eller mobil). Heraf `leadSubmission.spec.ts`: alle indsendelsesveje, tak efter svar, fejl og genforsøg, dobbelttryk og den rigtige intake uden database

Testene dækker:
- originalens sektioner og navne på forsiden
- beregnerens estimat
- at formularen viser tak uden at sende
- bundbjælken med ring-knap
- topbar og mobilmenu
- begge kunderejser til korrekt formulartrin
- direkte annoncebesøg
- `?intent=tilbud`

Unit-testen kræver, at hvert dokumentationsspørgsmål på siderne står i `docs/copy/arbejdsudkast.md`.

**Testet på previewet (2026-11-29, commit `2dd9de0`, fiktive data):**
- `leadSubmission.spec.ts` blev kørt mod previewet: 14 bestået (desktop og mobil). Testene dækker alle formularer, "tak først efter svar", fejl med genforsøg og bevarede felter, og at et dobbelttryk kun sender én gang. Svaret blev simuleret i browseren, så forløbet kunne times.
- Rigtig indsendelse uden simulering:
  - Vejene `ring_op_forside`, `ring_op_privat`, `ring_op_erhverv`, `beregner` og `forsikringstjek` sendte korrekt `formSource`, `leadType`, `utm_source` og `submissionId`.
  - Serveren svarede `503`, fordi der ingen database er.
  - Fejlbeskeden blev vist, og der kom ingen tak.

**Segmentvalget på forsiden** (commit `5fa0ae6`) er testet på previewet: 22 bestået i `leadSubmission.spec.ts` (desktop og mobil). Testene viser:
- "Privat" og "Erhverv" starter umarkerede og står på samme linje.
- Formularen kan ikke sendes uden et valg ("Vælg privat eller erhverv", ingen request).
- Begge valg sendes som `leadType` med `formSource: ring_op_forside`.
- Valg og felter bevares ved fejl.

Rigtig indsendelse uden simulering for begge valg gav `503` (ingen database). Valg og navn blev bevaret, og der kom ingen tak.

**Analyse:** Gavmild og Konkurrencerådets loyalitetsfund: `docs/analyse/gavmild-og-loyalitet.md` (kun forslag, intet indført).

**Gemt henvendelse:** Endnu ikke muligt på previewet, se "Det kræver Supabase på previewet". Når det er sat op, er testen den samme: Indsend fra hver vej, og find leadet i `/admin/leads` med "Formular" og segment.

## Åbne punkter

Se `docs/copy/arbejdsudkast.md`: dokumentationsspørgsmål 1–17 og forslag 1–4, som venter på ja. Hertil kommer brandstavningen ("Forsikringxperten" eller "ForsikringsXperten") og leadlagring mod Supabase.
