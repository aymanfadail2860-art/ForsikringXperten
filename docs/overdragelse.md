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
- `reviewIsFree` er sat til bekræftet efter ejerens instruktion, så "gratis" står overalt.
- Knapfarven er originalens `#fa6e1d`.

**Bevidste afvigelser:** Links følger projektets ruter. Booking-knapperne går ind i forsikringstjekket med segmentet valgt på `/privat` og `/erhverv`. Den fulde tabel står i `docs/copy/arbejdsudkast.md`.

**Formularerne sender intet, som i originalen.** Forslaget om at koble dem til `/api/leads` venter på ja.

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
- vitest: 55/55
- Playwright: 115 bestået, 9 sprunget over (de gælder kun det andet projekt, desktop eller mobil)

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

**Ikke en gemt henvendelse:** Hverken funnelen mod Supabase eller originalens formularer gemmer noget i preview.

## Åbne punkter

Se `docs/copy/arbejdsudkast.md`: dokumentationsspørgsmål 1–17 og forslag 1–4, som venter på ja. Hertil kommer brandstavningen ("Forsikringxperten" eller "ForsikringsXperten") og leadlagring mod Supabase.
