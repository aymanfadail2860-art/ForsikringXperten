# Overdragelse — forside og landingssider

Kort status til næste session.

## Hvor

- **Repo og branch:** `aymanfadail2860-art/ForsikringXperten`, branch `claude/forside-konvertering-v2`.
- **Preview:** https://forsikringxperten-git-claude-forside-konvertering-v2-skrotnu.vercel.app
  (Vercel-projekt `forsikringxperten`, team `Skrotnu`). Brandnavnet er ForsikringsXperten.
- **Facit for design og tekst:** https://forsikring-savings-guide.lovable.app
  (`/privatforsikringer` og `/erhvervsforsikringer` svarer til vores `/privat` og `/erhverv`).
- **Push:** Pushes fra klonen `/home/user/forsikringxperten`, der har skriveadgang via sessionen. Arbejdskopien `/home/user/ForsikringXperten` har `node_modules`.

## Hvad siden er nu

**Design:** Hele sitet bruger Lovable-udtrykket.
- Plus Jakarta Sans til al tekst, Lovables farver (navy `#0b1a31`/`#10284d` og orange) og lys baggrund med blå-orange glød i toppen.
- Pill-knapper, hvide kort med 24 px radius og en lys footer.
- Logoet er en navy cirkel med "Forsikring" og et orange "x" og "perten".
- Knapper bruger `#e55a00` i stedet for Lovables `#fa6e1d`, fordi hvid tekst på den lyse orange kun har 2,9:1 kontrast.

**Struktur:**

| Side | Indhold | Mål |
|---|---|---|
| `/` | Lovable-hero (overskrift, lead, to knapper, tjekliste, kort) og "Vi rådgiver privat og erhverv". Derefter footer. | `/privat`, `/erhverv` |
| `/forside-b` | Samme med en anden overskrift (A/B, se `docs/FORSIDE-AB.md`) | samme |
| `/privat` | Hero, 6 policekort, "De fem huller, vi leder efter", tilbudskort og navy bånd | `/forsikringstjek?type=privat` |
| `/erhverv` | Hero, 6 brancher (risici og fejl), "Sådan arbejder vi med erhverv", tilbudskort og navy bånd | `/forsikringstjek?type=erhverv` |

**Navigation:** Topbaren har Privat, Erhverv, Guides, Om os og en orange knap. Mobil har kun en rund menuknap. Menuen er en simpel liste med én orange knap. Der er ingen undermenuer.

**Bundbjælke:** Den bærer segmentet på landingssiderne og vises ikke på forsiden.

**Hvad der er ændret i Lovable-teksten:** se `docs/copy/arbejdsudkast.md`.

## Filer

- Tekst: `src/content/pageCopy.ts`. Knaptekster i `src/config/cta.ts` (styres af "gratis"-flaget).
- Komponenter: `src/components/marketing/FrontPage.tsx`, `SegmentPages.tsx`, `LandingParts.tsx` og `FunnelLinks.tsx`.
- Fælles: `src/app/layout.tsx` (font), `src/app/globals.css` (farver), `Header.tsx`, `Footer.tsx`, `Logo.tsx`, `StickyMobileCta.tsx`, `ui/Button.tsx` og `config/navigation.ts`.
- **Uændret:** funnel, formularlogik, `/api/*`, `/lp/*`-kampagnesider, produkt- og branchesider. De får blot ny font og farve.

## Tracking (`cta_click.cta_location`)

| Placering | Hvad |
|---|---|
| `hero_starter` | Forsidens knapper til `/privat` og `/erhverv` |
| `segment_hero` | Landingssidens hero-knap |
| `segment_card` | Policekort og branchekort (ny) |
| `segment_offer` | Hullerne, tilbudskortet og det navy bånd |
| `sticky_mobile`, `header` | Uændret |

`cta_label` er ændret til Lovable-teksterne ("Book gennemgang" og "Book risikogennemgang"). Sammenlign derfor på tværs af udgivelser via `cta_location`.

## Verificeret

Lokalt mod en produktionsbuild i Chromium:
- **Typecheck og lint:** rene.
- **vitest:** 56/56.
- **Playwright:** 111 bestået, 9 sprunget over (de gælder kun det andet projekt, desktop eller mobil).

Testene dækker:
- topbaren og mobilmenuen
- forside → landingsside → korrekt formulartrin for begge segmenter
- direkte annoncebesøg
- `?intent=tilbud`
- tracking pr. placering
- bundknappens overdragelse i begge scrollretninger

Unit-testene afviser undokumenterede påstande: ratings, besparelser, "certificeret", "gratis" uden flag og svartider.

Sammenligningen side om side med Lovable ved 390 og 1440 px viser:
- overskriften har samme størrelse som i Lovable (36 px på mobil, 60 og 48 px på desktop)
- overskriften står samme sted (±5 px)
- knapperne har samme højde (56 px)

**Ikke en gemt henvendelse:** `/api/leads` er kun testet med mocks. Supabase er ikke konfigureret i preview.

## Åbne punkter

1. **Bekræft fakta i `site.ts`:**
   - "gratis" (`reviewIsFree`) slår Lovables "Book gratis gennemgang" til
   - svartid (Lovable siger 24 timer, `site.ts` siger 1-2 hverdage)
   - telefon (Lovables +45 70 12 34 56 ligner en pladsholder)
   - CVR og registrering som forsikringsformidler
2. **Rigtige tal og cases:** Ratings, kundeantal, besparelser og cases fra Lovable kan først vises, når de er dokumenteret.
3. **Rådgiverfoto:** et rigtigt foto med samtykke kan erstatte Lovables billede i heroen.
4. **Brandnavn:** logoet skriver "Forsikringxperten", mens briefen skriver "ForsikringsXperten".
5. **Leadlagring** mod et rigtigt Supabase-projekt.
