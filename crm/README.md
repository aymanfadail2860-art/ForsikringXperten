# ForsikringsXperten CRM

Internt lead-CRM for rådgiverne. Det er en selvstændig Next.js-app med eget login, egen navigation og eget Vercel-projekt. Den deler kun databasen (Supabase) med hjemmesiden, og hjemmesiden har intet link hertil.

Overdragelse, adgangsmodel og opsætning står i `../docs/crm.md`.

## Struktur

| Sti | Indhold |
|---|---|
| `src/app/(app)/` | Min arbejdsdag (`/`), Leads, Fælles kø, Rapport, Team og serverhandlinger (`actions.ts`) |
| `src/app/login`, `auth/*`, `velkommen` | Login, invitations- og nulstillingslinks, valg af adgangskode |
| `src/lib/db.ts` | Al dataadgang som kald af databasefunktioner (`crm_*`) under medarbejderens egen session |
| `src/lib/auth.ts` | `requireStaff` og `requireAdmin`, som spørger databasen (`crm_me`) ved hver forespørgsel |
| `src/lib/time.ts` | Dansk tid (Europe/Copenhagen), hurtigvalg til opfølgning, kroner |
| `../supabase/migrations/0004–0007` | Skema, RLS, funktioner og rapport |
| `../supabase/tests/crm_access.sql` | Adgangs- og arbejdsgangstest, der kører direkte mod databasen og ruller tilbage |

## Miljøvariabler (Vercel-projektet for CRM'et)

| Variabel | Hemmelig? | Bruges til |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Nej | Supabase-projektets URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Nej | Den offentlige nøgle. Al adgang til data går gennem medarbejderens login og RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **Ja, kun server** | Udelukkende til at oprette inviterede konti og engangslinks (Supabase Auth admin-API). Den bruges aldrig til at læse leads |

## Kommandoer

```bash
npm install
```

```bash
npm run verify
```

`verify` kører typecheck, lint, unit-tests og build.

### Lokale end-to-end-tests

Testene kører uden Supabase:
- **Database:** en lokal Postgres, bygget af præcis de samme migrationer.
- **CRM:** i `CRM_DATA_MODE=localpg`, hvor kun loginnet er emuleret.
- **Hjemmesiden:** den rigtige hjemmeside, peget mod `tests/support/rest-shim.mjs`, som svarer som Supabase på `submit_lead`.

Postgres skal lytte på `/tmp:5499`.

1. Byg hjemmesiden mod testbroen. Kør det fra repository-roden:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 NEXT_PUBLIC_SUPABASE_ANON_KEY=local-test-anon npx next build
```

2. Byg CRM'et og kør testene:

```bash
npx next build && npx playwright test
```

Byg hjemmesiden igen uden variablerne bagefter, før dens egne tests køres.

### Demotilstand (offentlig demo uden login)

Med `CRM_DATA_MODE=demo` kører appen på en Postgres i hukommelsen (PGlite). Den bruger de samme migrationer som Supabase (`src/lib/demo/migrations.generated.ts`, som genereres ved build) og har kun fiktive personer (`src/lib/demo/seed.ts`).

Den besøgendes ændringer ligger kun i den besøgendes egne cookies. Opsætning og slukning står i `../docs/crm.md`.

Test demoen lokalt med:

```bash
npx next build && npx playwright test -c playwright.demo.config.ts
```
