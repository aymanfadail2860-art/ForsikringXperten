# Overdragelse — forside og landingssider

Kort status til næste session.

## Hvor

- Repo: `aymanfadail2860-art/ForsikringXperten`, branch `claude/forside-konvertering-v2`.
- Preview: https://forsikringxperten-git-claude-forside-konvertering-v2-skrotnu.vercel.app
  (Vercel-projekt `forsikringxperten`, team `Skrotnu`). Brandnavnet er ForsikringsXperten.
- Produktion, backend og andre projekter er uden for opgaven.

## Hvad siden er nu

Tre sider fortæller én historie hver, i rækkefølgen Hook → Story → Offer. Ordene
står kun i arbejdsudkastet. Al synlig tekst ligger i `src/content/pageCopy.ts`.
Begrundelser, fravalgte overskrifter og reglerne for, hvad vi må love, står i
`docs/copy/arbejdsudkast.md`.

| Side | Hvad den gør | Knap → mål |
|---|---|---|
| `/` | Overskrift, ét policeudsnit (årspris mod selvrisiko), tre sætninger, to indgange. Derefter footer. | "Privat" → `/privat`, "Erhverv" → `/erhverv` |
| `/forside-b` | Samme side med en anden overskrift. A/B-testen måler nu overskriften. | samme |
| `/privat` | Kontoudtog med forsikringslinjen markeret, derefter parret der er flyttet sammen (forsikringssum fra 2019), en rådgivers tre spørgsmål og tilbuddet. | "Få gennemgået mine forsikringer" → `/forsikringstjek?type=privat` |
| `/erhverv` | "Tilbud indhentet i år" med firmaets forsikringer markeret som "Ingen", derefter tømreren med værktøj i bilerne, tre spørgsmål og modbuddet. | "Få et modbud til mit firma" → `/forsikringstjek?type=erhverv` |

Begge landingssider har også et diskret link til `?intent=tilbud`.

**Det gennemgående greb** er `PolicySlip`: få linjer i dokumentets serif, hvor én
linje er markeret grønt. Markeringen tegnes kun i første skærm, og
alle udsnit er mærket "Eksempel".

**Navigation:** "Privat" og "Erhverv" er almindelige links i topbaren og i mobilmenuen, uden
undermenuer. Produktsiderne (`/privat/bilforsikring` osv.) ligger fortsat i
footeren og sitemap.

**Segmentet vælges én gang:** På `/privat` og `/erhverv` går headerknappen og den faste bundknap til
det rigtige flow (`ctaForPath()` i `src/config/cta.ts`). Bundknappen vises
ikke på forsiden.

## Filer

- Tekst: `src/content/pageCopy.ts`
- Sider: `src/components/marketing/FrontPage.tsx`, `LandingPage.tsx`, `PolicySlip.tsx`, `FunnelLinks.tsx`
- Ruter: `src/app/(site)/page.tsx`, `forside-b/page.tsx`, `privat/page.tsx`, `erhverv/page.tsx`
- Navigation og knapper: `src/config/navigation.ts`, `src/config/cta.ts`, `Header.tsx`, `StickyMobileCta.tsx`
- Fjernet fra forsiden og slettet: Hero, sammenligning, trin, segmentpanel, trust-bånd, områder,
  cases-teaser og SegmentOverview (kan hentes i historikken før denne runde)
- Uændret: funnel, formularlogik, `/api/*`, `/lp/*`-kampagnesider, produkt- og branchesider

## Tracking

- `cta_click` / `cta_location`:
  - `hero_starter` er forsidens to indgange. Navnet er uændret, men målet er nu landingssiden.
  - `segment_hero` er knappen i landingssidens top (ny).
  - `segment_offer` er knappen efter historien og tilbudslinket (ny).
  - `sticky_mobile` og `header` er uændrede.
- `cta_label` for privat er ændret fra "Sammenlign mine forsikringer" til "Få gennemgået mine forsikringer".
  Sammenlign på tværs af udgivelser via `cta_location`.
- `hero_variant` (a/b) udledes stadig af `/` og `/forside-b`. Se `docs/FORSIDE-AB.md`.

## Verificeret

Lokalt mod en produktionsbuild i Chromium:
- typecheck og lint er rene
- vitest: 56/56
- Playwright: 112 bestået og 8 sprunget over (gælder kun det andet projekt, desktop eller mobil)

Testene dækker:
- topbaren og mobilmenuen
- forside → landingsside → korrekt formulartrin for begge segmenter
- direkte kampagnebesøg på `/privat` og `/erhverv`
- tilbudsindgangen
- tracking for alle nye placeringer
- bundknappens overdragelse ved langsom scroll i begge retninger på begge landingssider

Unit-testene tjekker, at teksten ikke lover "gratis", "uforpligtende",
svartider eller besparelser, så længe de ikke er bekræftet i `site.ts`.

**Ikke en gemt henvendelse:** `/api/leads` er kun testet med mocks. Supabase er
ikke konfigureret i preview.

## Åbne punkter

1. **Brandnavn.** Logoet og `siteConfig.siteName` skriver "Forsikringxperten". Briefen bruger "ForsikringsXperten". Den synlige tekst undgår navnet. Beslut stavemåden, og ret den så ét sted.
2. **Bekræft fakta** i `src/config/site.ts`: gratis, svartid, telefon og hvem der kontakter kunden. Teksten åbner automatisk for dem, når de er `verified`.
3. **Rigtige cases.** Når en filmet kunde har sagt ja, er historie-sektionen på landingssiden stedet. Eksemplerne er tænkte og må ikke præsenteres som kunder.
4. **Leadlagring** mod et rigtigt Supabase-projekt.
5. **Footeren** fylder stadig ~1,5 mobilskærm. Den er ikke ændret i denne runde.
