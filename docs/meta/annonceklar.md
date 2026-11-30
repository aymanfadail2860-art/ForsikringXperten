# Meta-trafik til /erhverv og /privat: status og beslutninger (2026-11-30)

- **Branch:** `claude/lead-crm`. Det er den eneste, hvor hjemmesidens preview har forbindelse til Supabase.
- **Preview:** https://forsikringxperten-git-claude-lead-crm-skrotnu.vercel.app
- **Bemærk:** Previewet kræver Vercel-login (se "Lancering").

## Beslutning

| Side | Vurdering | Hvad der mangler før en lille test |
|---|---|---|
| **/erhverv** | **Afventer, men tæt på** | <ul><li>Produktion skal kunne gemme leads.</li><li>Annoncelinket skal åbne uden Vercel-login.</li><li>"Gratis" skal bekræftes eller fjernes.</li><li>Pixel-ID og CAPI-nøgle skal sættes og testes i Meta Test Events.</li></ul>Første skærm har ingen udokumenterede tal. |
| **/privat** | **Afventer** | <ul><li>Det samme som /erhverv.</li><li>Første skærm lover "i gennemsnit 4.300 kr. om året" og "gennemgået gratis". Begge dele er udokumenterede. Annoncér ikke med tallet, før det er dokumenteret eller fjernet.</li></ul> |

## 1. Rejsen fra annonce til formular på mobil

Testet med en iPhone-skærm (390×664 synligt), som førstegangsbesøgende med kampagneparametre og cookie-banneret synligt. Målingen kørte på "langsom 4G" (150 ms ventetid, 1,6 Mbit/s) med en 4× langsommere CPU, mod et lokalt produktionsbuild.

| | /erhverv | /privat |
|---|---|---|
| Første indhold (FCP) | 0,8 s | 0,8 s |
| Største element (LCP) | 2,3 s | 2,3 s |
| Tryk → næste skærm (forsikringstjekket) | ca. 1,0 s (sideskift på langsom 4G) | ca. 0,9 s |
| Tryk → synlig respons i formularerne (INP-grundlag) | højst 104 ms | højst 104 ms |
| Indsend → takbesked | 0,3 s | 0,3 s |
| Gentaget segmentvalg | Nej: tjekket starter på "Hvilken virksomhed" | Nej: starter på "Hvilke forsikringer". **Rettet:** "Beregn min besparelse" spurgte igen |
| Banner dækker | **Ja: hele underteksten og begge knapper** | **Ja: underteksten med 4.300 kr. og begge knapper** |
| Bundknap dækker formular | **Rettet** (dækkede send-knappen på "Bliv ringet op") | **Rettet** |
| Fungerer med afviste cookies | Ja | Ja |

**Rettet på previewet (tekniske fejl, ingen ændring af tekst eller design):**
1. Bundknappen på mobil viger nu, mens "Bliv ringet op"-formularen eller lommeregneren er på skærmen. Før lå den oven på send-knappen.
2. "Beregn min besparelse" på /privat åbner lommeregneren med "privat" valgt (trin 2 af 3) i stedet for at spørge igen.

**Fund, der kræver dit ja (design/tekst):**
- **A. Cookie-banneret fylder ca. 55 % af første skærm** (ca. 340 px). Før kunden har valgt, ser de kun "ERHVERV/PRIVAT" og overskriften. Det er værst på mobil fra en annonce.
  - **Forslag:** samme tekst og samme tre valg, men kompakt: tekst i én blok og knapperne på én linje.
  - Banneret bliver 151 px, og hovedknappen er synlig over det.
  - Skærmbillede: `forslag-kompakt-banner-*.png`.
  - "Accepter alle" og "Kun nødvendige" har fortsat samme vægt.
- **B. Knappen lover "Book gratis (risiko)gennemgang", men næste trin er et spørgeskema** på 5 eller 7 trin, ikke en kalender. Forslag under tekst.
- **C. Tjekket starter på "Trin 2 af 7" / "Trin 2 af 5"**, fordi segmentet allerede er valgt. Forslag: tæl fra 1 ("Trin 1 af 6" og "Trin 1 af 4").
- **D. Første skærm efter klik viser en generel overskrift** ("Lad os få overblik over dine forsikringer"), og spørgsmålet ligger nederst på skærmen. Forslag: en overskrift, der gentager annoncens løfte, eller at siden starter ved spørgsmålet.

## 2. Tekstforslag (Hook–Story–Offer)

Forslagene bygger på de to værdier: **at finde huller i dækningen** og **at undersøge muligheden for at spare penge**. De bruger ingen tal eller garantier, der ikke er dokumenteret.

### /erhverv, første skærm

| | Nuværende | Forslag |
|---|---|---|
| Etiket | ERHVERV | For virksomheder |
| Hook | Er virksomheden både overforsikret og underdækket? | Har virksomheden huller i forsikringerne – eller betaler den for meget? |
| Story | Det er den typiske situation, vi finder. Vi kortlægger jeres reelle risici, forhandler med selskaberne og samler programmet ét sted. Gratis og uforpligtende. | En rådgiver gennemgår jeres policer med jer: Hvad dækker de, hvor er der huller i forhold til jeres drift, og kan I få det samme billigere? I får et klart svar – også hvis det er, at I allerede er godt dækket. |
| Offer (knap) | Book gratis risikogennemgang | Start virksomhedens forsikringstjek |
| Under knappen | – | 6 korte spørgsmål · ca. 2 minutter · derefter ringer en rådgiver |

**Den tvivl, ændringen løser:**
- **Hvem gælder det?** Virksomheder, sagt i klartekst.
- **Hvad gør rådgiveren konkret?** Gennemgår policerne, finder huller og undersøger prisen.
- **Hvad sker der ved klik?** Et spørgeskema og derefter et opkald.
- **Knappen** lover ikke længere en booking, som ikke kommer.
- **"Gratis"** og "24 timer" bruges først, når du har bekræftet dem.

### /privat, første skærm

| | Nuværende | Forslag |
|---|---|---|
| Etiket | PRIVAT | For dig og din familie |
| Hook | Dine privatforsikringer – gennemgået gratis | Er du dækket der, hvor det tæller – og betaler du for meget? |
| Story | Familier, bilister, husejere og lejere sparer i gennemsnit 4.300 kr. om året, når vi gennemgår policerne. Du får bedre dækning – ikke bare en lavere pris. | En rådgiver gennemgår dine forsikringer – bil, hus, indbo, ulykke og rejse – og viser dig, hvor der er huller i dækningen, og om du kan få det samme billigere. Du bestemmer selv, om du vil skifte. |
| Offer (knap) | Book gratis gennemgang | Start mit forsikringstjek |
| Under knappen | – | 4 korte spørgsmål · ca. 2 minutter · derefter ringer en rådgiver |
| Sekundær knap | Beregn min besparelse | Uændret (lommeregneren viser et estimat) |

**Den tvivl, ændringen løser:**
- **Påstanden fjernes:** Det udokumenterede gennemsnit (4.300 kr.) bliver erstattet af det, rådgiveren faktisk gør.
- **Valget er kundens:** "Du bestemmer selv" fjerner frygten for at blive solgt noget.
- **Knappen siger, hvad der sker.**

## 3. Påstande der kræver din bekræftelse før annoncering

| Påstand | Hvor | Status |
|---|---|---|
| Telefon **+45 70 12 34 56** | Footer, bundknappen "Ring til os", kontakt | **Ligner et pladsholdernummer. Bekræft, før annoncer kører**, fordi bundknappen ringer til det |
| **CVR 00000000** | Footer ("Forsikringsformidling. CVR 00000000.") | **Pladsholder. Skal være det rigtige CVR** (krav for forsikringsformidler) |
| "**Gratis**" / "100 % gratis" | Overskrift på /privat, knapper, /erhverv-undertekst | Ikke bekræftet (`reviewIsFree` er ubekræftet). Vises kun fordi det er slået til for gennemgang |
| "**Svar inden for 24 timer**" / "ringer inden for 24 timer på hverdage" | Forside, tak-besked, tillidslister | Ubekræftet svartid. Kræver, at rådgiverne faktisk kan holde den |
| "**4,9/5 baseret på 500+ kunder**", 500+ kunder, 5.000+ forsikringer | Forsiden (ikke /privat eller /erhverv) | Ingen kilde (Trustpilot el.lign.). Må ikke stå i annoncer uden kilde |
| "**Certificeret (forsikrings)rådgiver**" / "Registreret forsikringsformidler" | Forside, billede-alt | Kræver registrering hos Finanstilsynet og angivelse af navn/registreringsnummer |
| "**i gennemsnit 4.300 kr. om året**" | /privat første skærm, forsiden | Udokumenteret |
| "**spar op til 35 %**", "**typisk 8–35 %**" | Sidetitler/beskrivelser (/privat, /erhverv, forside), erhvervsbåndet | Udokumenteret |
| "**Typisk besparelse: … kr./år**" pr. produkt og branche | Kortene på /privat og /erhverv | Udokumenteret |
| **Kundecases** (fx Lars, 17.000 kr.) | Forsiden/cases | Udokumenteret (registreret i `docs/copy/arbejdsudkast.md`) |
| Lommeregnerens tal | Forsiden | Vises som estimat. OK, hvis det står som estimat i annoncen |

Annoncetekster i Meta må ikke gentage tal eller garantier fra listen, før de er bekræftet.

## 4. Bevis: fra annonce til rådgiver

| Rejse | Hvor testet | Resultat |
|---|---|---|
| /erhverv → "Bliv ringet op" (dobbelttryk), cookies accepteret, kampagne `test-erhverv-meta` | Lokal ende-til-ende: rigtig hjemmeside, rigtig `/api/leads`, testbro, Postgres med samme migrationer, CRM | **1 lead** · erhverv · `ring_op_erhverv` · facebook/test-erhverv-meta · fbclid gemt · virksomhed gemt · i fælleskøen med "Meta (Facebook/Instagram) · test-erhverv-meta" · leadsiden viser telefon, e-mail, virksomhed, segment, formular og kampagne |
| /erhverv → hovedknap → /forsikringstjek, første indsendelse fejler, genforsøg | Samme | Fejlbesked vises, intet `Lead` før succes, svar bevaret · genforsøg med samme indsendelses-id · **1 lead** · erhverv · `forsikringstjek` · test-erhverv-meta |
| /privat → "Bliv ringet op", første indsendelse fejler | Samme | Fejl vises, **navn og e-mail bevaret** · **1 lead** · privat · `ring_op_privat` · test-privat-meta |
| /privat → hovedknap → /forsikringstjek, **cookies afvist** | Samme | **1 lead** · privat · `forsikringstjek` · test-privat-meta · **intet sendt til Meta**: Pixel-script ikke hentet, ingen CAPI |
| Samme indsendelses-id to gange; interne felter (status, rådgiver) forsøgt sat udefra | Rigtig Supabase-database (2026-11-30, rullet tilbage) og lokal | Ét lead. Felterne ignoreres |
| Deployet preview: /erhverv svarer 200 med den nye kode | Deployet preview (hentet via Vercel) | OK. **Ikke** udfyldt og indsendt i en rigtig browser: dette arbejdsmiljø må ikke åbne previewet |

**Skal stadig prøves på det endelige offentlige domæne:**
1. Annoncelinket åbner uden Vercel-login.
2. En godkendt testhenvendelse fra hver side ender i CRM'et.
3. `Lead` vises i Meta Test Events med samme event-ID fra browser og server, og tæller én gang.

## 5. Meta-måling

**Før i dag:**
- Meta Pixel blev indlæst efter markedsføringssamtykke og sendte kun `PageView`.
- `lead_submitted` gik kun til GTM's dataLayer og indeholdt forsikringssvar.
- Der var ingen Conversions API.
- Ingen tracking-ID'er er sat i Vercel.

**Nu (`src/lib/analytics/meta.ts`, `src/services/meta/capi.ts`):**
- **Hvornår:** `Lead` sendes først, når serveren har bekræftet, at henvendelsen er gemt. Ved fejl eller før succes sendes intet.
- **Samtykke:** Kun med markedsføringssamtykke. Uden samtykke hentes Pixel-scriptet ikke, der sendes ingen CAPI, og formularen virker uændret.
- **Dedublering:** Browser (Pixel) og server (Conversions API) sender samme eventnavn `Lead` og samme event-ID `lead.<indsendelses-id>`. Genforsøg genbruger ID'et, og en gentaget indsendelse sender ikke CAPI igen.
- **Indhold:** Eventet indeholder kun formularkilden (`content_name`). Serveren sender desuden IP, user agent og `_fbp`/`_fbc` til at genkende klikket. Der sendes ingen navne, telefon, e-mail, fritekst eller forsikringssvar.
- **Ingen data i URL'er:** URL'en sendes uden forespørgselsdel, og adgangsnøglen ligger i body og ikke i URL'en.
- **Ingen automatisk opsamling:** Pixelens automatiske opsamling af knapper og formularfelter er slået fra (`autoConfig false`).
- **dataLayer:** `lead_submitted` i dataLayer har ikke længere forsikringssvar.
- **Testet:** Kun lokalt (unit-tests og ende-til-ende mod en lokal opsamler i stedet for Meta). **Ikke verificeret i Meta Test Events**, fordi der ikke er adgang til et Pixel-ID eller en CAPI-nøgle.

**Det skal sættes i hjemmesidens Vercel-projekt (`forsikringxperten`)**, når du har godkendt:

| Variabel | Hemmelig | Bemærkning |
|---|---|---|
| `NEXT_PUBLIC_META_PIXEL_ID` | Nej | Pixel-ID fra Meta Events Manager |
| `META_CAPI_ACCESS_TOKEN` | **Ja** | Conversions API-nøgle fra Events Manager → Indstillinger. Typen skal være *Sensitive* |
| `META_TEST_EVENT_CODE` | Nej | Kun under test, fx `TEST12345`. Fjernes før rigtig trafik |

## 6. Annoncelinks

Brug det endelige domæne, ikke `*.vercel.app`, som kræver Vercel-login. I Metas felt "URL-parametre":

```text
utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}
```

**Eksempler:**
- `https://<domæne>/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=erhverv-test-dec&utm_content=annonce-a`
- `https://<domæne>/privat?utm_source=facebook&utm_medium=paid_social&utm_campaign=privat-test-dec&utm_content=annonce-a`

`fbclid` tilføjes af Meta selv og gemmes på leadet. I CRM'ets rapport kan du filtrere på kanal "Meta" og kampagne.

## 7. Lancering: kontroller

1. **Domæne og adgang:** Hjemmesidens Vercel-projekt har Vercel-login på alt undtagen eget domæne, og der er intet eget domæne i dag. Knyt `forsikringsxperten.dk` (eller et underdomæne) til projektet, og åbn annoncelinket i et privat vindue uden at være logget ind.
2. **Produktion kan gemme leads:** Supabase-variablerne er i dag kun sat for preview på `claude/lead-crm`.
   - Sæt `NEXT_PUBLIC_SUPABASE_URL` og `NEXT_PUBLIC_SUPABASE_ANON_KEY` for Production.
   - Flet branchen til den branch, du deployer produktion fra.
   - Send én godkendt testhenvendelse pr. side, og find den i CRM'et.
3. **Meta:**
   - Sæt de tre variabler (punkt 5).
   - Send én testhenvendelse med accepterede cookies, og se ét `Lead` i Test Events med "Deduplikeret" for browser og server.
   - Send én med afviste cookies: der må ikke komme noget i Test Events.
   - Fjern `META_TEST_EVENT_CODE` bagefter.
4. **Påstande:** Tag stilling til punkt 3, i hvert fald CVR, telefon og "gratis".

## Beslutninger, der kræver dit ja

1. Kompakt cookie-banner på mobil (samme tekst, samme valg).
2. Ny tekst på første skærm på /erhverv og /privat (afsnit 2), herunder knapteksten "Start … forsikringstjek" i stedet for "Book gratis …".
3. Trintæller fra 1, når segmentet er valgt på forhånd.
4. Påstandene i afsnit 3: bekræft, ret eller fjern hver enkelt.
5. Pixel-ID og CAPI-nøgle, og om der skal bruges Test Events først.
6. Eget domæne og produktion: Supabase-variabler for Production og deploy.
7. Annoncebudget for en lille test, når 1–6 er på plads.
