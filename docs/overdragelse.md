# Overdragelse — forsiden

Kort status til næste session. Detaljer står i commit-beskederne.

## Hvor

- Repo: `aymanfadail2860-art/ForsikringXperten`, branch `claude/forside-konvertering-v2`.
- Preview: https://forsikringxperten-git-claude-forside-konvertering-v2-skrotnu.vercel.app
  (Vercel-projekt `forsikringxperten`, team `Skrotnu`). Brandnavnet er ForsikringsXperten.
- Produktion og andre projekter er uden for opgaven.

## Hvad forsiden gør nu (`b54628b`)

| Beslutning | Hvorfor | Filer |
|---|---|---|
| Heroen er **to døre**: mørk "Til mit firma", lys "Til mig og familien". Hver har sin markerede policelinje, en rådgivernote og sin egen knap. | Meta-trafikken er to personer. De skal kunne vælge vej med ét tryk uden at læse, og de kan skelne dørene også i gråtoner. Begge knapper ligger på første mobilskærm. | `src/components/marketing/Hero.tsx`, `HeroDoors.tsx` |
| **A/B**: kun noten i den private dør skifter (`/` og `/forside-b`). Erhvervsdøren er ens. | Sådan måler testen stadig én ting. | `src/content/policyExamples.ts` (`heroNotes`, `businessDoorExcerpt`) |
| **Første scroll = sammenligning side om side**, med et Firma/Privat-skift. Knappen følger valget. | Den gamle version stablede aftale A og B på mobil, så sammenligningen foregik i hukommelsen. | `CompareSection.tsx`, `compareExamples` |
| **Markeringen er det gennemgående greb**: tegnes én gang ved load i heroen, og igen ved skift i sammenligningen. Det er ingen andre steder. | Én orkestreret bevægelse, plus bevægelse, der svarer på en handling. Under reduceret bevægelse står den bare der. | `globals.css` (`.animate-mark`), `PolicyExcerpt.tsx` (`drawMark`) |
| Policetekst er sat i **Source Serif 4** (kun der), ikke monospace. | En police er et trykt dokument, ikke kode. | `src/app/layout.tsx`, `--font-policy` |
| Rækkefølgen er Hero → Sammenligning → "Det sker der, når du har trykket" → Segmentpanel → Områder → FAQ → CTA. Tillidsstriben indgår i heroens sidste linje. | Trinene siger klart, at en rådgiver kontakter dig, og de ligger før "er det mig?"-panelet. | `FrontPage.tsx`, `ProcessSection.tsx` |
| Headerens mobilknap er dæmpet (outline) på `/` og `/forside-b`. | Dørene er de grønne knapper. | `Header.tsx` |
| **Fejlrettelse**: `cn()` kender nu de egne skriftstørrelser. | `tailwind-merge` fjernede `text-white` på alle primære knapper, så de viste mørk tekst på grønt. | `src/lib/utils/cn.ts` |

Retning A ("policen løftet") blev skitseret og fravalgt. Den var en bedre udgave
af samme komposition, men løste ikke, at to personer skal vælge vej uden at
læse. Skitser og før/efter: `docs/design/forside-v3/`. Det oprindelige
designproblem: `docs/design/FORSIDE-BRIEF.md`.

## Indgange og tracking

- `?type=erhverv` og `?type=privat` fra dørene, sammenligningen og segmentpanelet. `?intent=tilbud` fra linket under dørene.
- `cta_click` med `cta_location`: `hero_starter` (dørene og tilbudslinket, uændret navn), `compare_section` (ny), `segment_split`, `sticky_mobile`.
- Bundknappen viger for alle `[data-cta-primary]`-knapper. Det gælder dørene, sammenligningen, segmentpanelet og CTA-båndet. Den er synlig ved trin-sektionen og FAQ.

## Verificeret (lokalt, `next build` + `next start`, Chromium)

- `npm run typecheck`, `npm run lint`: rene.
- `vitest`: 54/54.
- Playwright: 108 bestået, 6 sprunget over (mobil-only tests på desktop-projektet). Testene dækker privat-, erhvervs- og tilbudsindgang, begge versioner, scroll med bundknappen i begge retninger, tracking af dørklik og sammenligningsknap, samt `lead_flow_started`.
- Manuelt: reduceret bevægelse (markeringen vises straks) og synligt tastaturfokus på skiftet.

## Verificeret på previewet

- `f9389f0` er pushet. Vercel-deployment `dpl_5LMdUxGtuV5kXJQayZ14YvnYnTkf` er READY,
  og branch-aliaset peger på det.
- Den serverede HTML er hentet gennem Vercel og kontrolleret:
  - `/` viser begge døre, A-noten og ikke B-noten.
  - `/forside-b` viser begge døre, B-noten og ikke A-noten, og har `noindex`.
  - Begge sider linker til `?type=erhverv`, `?type=privat` og `?intent=tilbud`.
  - Previewet sender `x-robots-tag: noindex`. Det er Vercels standard for previews, ikke vores kode.
- **Ikke kørt mod previewet:** browsertests (klik, scroll, bundknap, tracking). Cloud-containeren
  kan ikke nå `*.vercel.app` direkte, så de er kun kørt lokalt.
  Næste session bør tjekke det på en rigtig telefon.
- En gennemtestet brugerrejse er ikke det samme som en gemt henvendelse:
  `/api/leads` er kun testet med mocks.

## Åbne punkter

1. **Rigtig telefon.** Gå previewet igennem på en telefon fra en Meta-annonce: begge døre, sammenligningsskiftet og bundknappen.
2. **Leadlagring.** Supabase er ikke konfigureret i preview. Indtil en rigtig henvendelse er gemt og set i `/admin`, er funnelen kun verificeret til og med afsendelse.
3. **Trafikfordeling A/B** er stadig ikke sat op (se `docs/FORSIDE-AB.md`).
4. **Rigtige cases.** Når en filmet kunde har givet samtykke, er sammenligningssektionen stedet. "Lars og de 17.000 kr." er stadig ikke dokumenteret og må ikke vises.
5. Footeren fylder ~1,7 mobilskærm. Den er ikke rørt i denne runde.
6. På en telefon med browserens værktøjslinje (~750 px synlig højde) kan privatknappen ligge lige under kanten. Firma-døren og starten på den private dør er altid synlige.
