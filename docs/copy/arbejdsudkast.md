# Arbejdsudkast — forside, /privat og /erhverv (Lovable-versionen)

**Facit:** https://forsikring-savings-guide.lovable.app er reference for både design
og tekst. Den synlige tekst ligger i `src/content/pageCopy.ts`.

**Metode: Hook → Story → Offer.** Ordene bruges kun her.

| Side | Hook | Story | Offer |
|---|---|---|---|
| `/` | "Betaler du for meget for dine forsikringer?" (Lovable) | Lead + kortet "Din forsikringspris, år for år" med pris, dækning og selvrisiko | To veje videre: "Se privatforsikringer" og "Se erhvervsforsikringer" (Lovable-knapper) |
| `/privat` | "Dine privatforsikringer – gennemgået gratis" | Seks policekort ("Er din sum korrekt?" …) og "De fem huller, vi leder efter" | "Få dine privatforsikringer tjekket" plus det navy bånd |
| `/erhverv` | "Er virksomheden både overforsikret og underdækket?" | Brancher med typiske risici og typiske fejl | "Sådan arbejder vi med erhverv" (3 trin), "Få en erhvervsgennemgang" og "Hvad koster det at vente et år mere?" |

## Hvor Lovable-teksten er ændret, og hvorfor

Kontrolleret mod `src/config/site.ts`, `src/content/cases.ts` og `docs/COMPLIANCE.md`.
Intet af nedenstående er dokumenteret i projektet.

| Lovable | Her | Grund |
|---|---|---|
| "4,9/5 baseret på 500+ kunder", tal-båndet (4,9/5 · 500+ · 5.000+ · 4.300 kr.) | Badge: "Forsikringstjek for privat og erhverv". Båndet er udeladt. | `socialProof` er ikke verificeret |
| "Vores kunder sparer i gennemsnit 4.300 kr. om året", "Typisk besparelse: …", "8–35 % af præmien", "spar op til 35 %" (titel) | Udeladt. Lead omskrevet i samme rytme. | Ingen dokumenterede besparelser. "spar op til" er på listen over forbudte formuleringer |
| Kundelogoer, citater (Jesper H., Louise B., Anders M.), cases (Familien Kjær, Nordvest Byg ApS, Restaurant Havnegade) | Udeladt | `cases.ts` er tom med vilje |
| "Certificeret rådgiver", "registrerede forsikringsformidlere", "Én fast rådgiver" | Udeladt. Vi skriver "en rådgiver". | `registrations` og `advisors` er tomme |
| Foto af "certificeret forsikringsrådgiver" | Udeladt | Et stockfoto som "vores rådgiver" er en opdigtet legitimation (COMPLIANCE §4) |
| "Vi sammenligner markedet", "forhandler med selskaberne", "på tværs af selskaberne" | "Vi gennemgår …", "giver dig et modbud" | `providerRelationship: "unknown"`, så ingen påstand om markedsdækning |
| "Skifter du, klarer vi opsigelse og flytning", trin 4–5 hos erhverv (implementering, årlig opfølgning) | Udeladt | `handlesSwitching` er ikke verificeret, og opfølgning er ikke et dokumenteret løfte |
| "Svar inden for 24 timer", telefonnummer | Udeladt. Ring-knappen i bundbjælken vises først, når nummeret er verificeret. | `responseTime` er ikke verificeret (og står som 1-2 hverdage, ikke 24 timer). Telefon er ikke verificeret. |
| "100 % gratis", "Book gratis gennemgang", "– gennemgået gratis", "Gratis og uforpligtende" | Følger `reviewIsFree.verified`. I dag: "Book gennemgang", "– gennemgået af en rådgiver", "Ingen binding". | Ét flag i `site.ts` slår Lovable-ordlyden til overalt |
| "Bliv ringet op"-formular (navn, telefon, e-mail) | Et tilbudskort med de tre næste skridt og én knap ind i den eksisterende formular | Formularlogik og samtykke bevares uændret |
| "Beregn min besparelse", "Bliv ringet op" (sekundær) | "Se hvad vi tjekker" / "Se din branche" (ankre på siden) | Der findes ingen beregner, og ingen anden vej end formularen |
| 9 policekort og 9 brancher | 6 og 6 | Kun det, vi har sider og indhold til. Kortere side |
| "De fem huller vi oftest finder" | "De fem huller, vi leder efter" | "Oftest" er en hyppighedspåstand uden data |

Erhvervs hero-lead er omskrevet fra "Det er den typiske situation, vi finder.
… forhandler med selskaberne …" til "Det sker let, når aftalerne er tegnet over
flere år. … giver dig et modbud, du kan sammenligne med det, I har i dag."
