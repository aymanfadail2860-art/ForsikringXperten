# Arbejdsudkast — forside, /privat og /erhverv

Metode: Hook → Story → Offer på alle tre sider. Ordene står kun her, aldrig på
siden. Den endelige tekst ligger i `src/content/pageCopy.ts`; dette dokument
forklarer valgene.

## Hvad vi må love (tjekket i `src/config/site.ts` og funnelen)

| Spørgsmål | Svar i projektet | Konsekvens for teksten |
|---|---|---|
| Hvem kontakter kunden? | "En rådgiver". Ingen navngivne rådgivere. | Vi skriver "en rådgiver", aldrig et navn eller et foto. |
| Hvordan? | Kunden vælger: opkald, en tid i kalenderen eller e-mail (`contactMethodLabels`). | Står i Offer som tre muligheder. |
| Svartid | `responseTime` er ikke bekræftet. | Ingen svartid nævnes. |
| Gratis | `reviewIsFree` er ikke bekræftet. | Ordet "gratis" bruges ikke. Heller ikke "uforpligtende". I stedet: "Du bestemmer selv, om du vil ændre noget." |
| Markedsdækning | `providerRelationship: "unknown"`. | Ingen "vi sammenligner selskaber", ingen navne på selskaber. |
| Besparelse | Ingen dokumenterede besparelser eller cases. | "om du kan betale mindre", aldrig et beløb, man sparer. |
| Modbud | Ydelsen for erhverv (`segmentCta.business`). Ikke et løfte om lavere pris. | "et modbud, du kan lægge ved siden af din nuværende aftale". |
| Antal trin | Privat 5, erhverv 7. | Intet antal. "Et par korte spørgsmål". |
| Følsomme data | Funnelen spørger aldrig om CPR, helbred eller betaling. | Må siges direkte. |

Alle tal i eksemplerne (9.840 kr., 8.000 kr., 300.000 kr., 25.000 kr., 80.000 kr.)
er tænkte og mærket "Eksempel" på siden.

---

## Forsiden `/`

**Hook — tre muligheder**

1. Hvad betaler du for – og hvad står du selv med?
2. Du kender prisen på dine forsikringer. Kender du regningen, når noget sker?
3. Betaler du for meget – eller er du dækket for lidt?

Valgt til `/` (version A): **2**. Den bruger to ord, læseren kender fra sin
egen økonomi: *prisen*, som man ser hver måned, og *regningen*, som man først
ser den dag, man skal bruge forsikringen. Spændingen ligger i ordskiftet, ikke i
et spørgsmålstegn.

Version B (`/forside-b`): **1**, briefens eget pejlemærke. Det er nu overskriften,
A/B-testen måler — alt andet er ens.

**Story** — én visuel detalje og tre sætninger. Detaljen er et udsnit af en
police med to linjer: hvad du betaler om året, og hvad du selv betaler pr.
skade. Den anden er markeret. Det er overskriften vist som tal.

**Offer** — to indgange, Privat og Erhverv, der fører til hver sin
landingsside. Derefter footeren.

---

## `/privat`

**Hook — tre muligheder**

1. Forsikringen er lige trukket. Ved du, hvad du fik for pengene?
2. Du betaler hver måned. Men hvad betaler du selv, den dag det brænder?
3. Jeres forsikringer blev tegnet til et andet liv end det, I har nu.

Valgt: **1**. Den møder læseren i det øjeblik, briefen beskriver — beløbet på
kontoen — og stiller spørgsmålet, kontoudtoget ikke kan svare på.

**Story** — parret, der er flyttet sammen. Valgt frem for bilejeren, fordi den
rummer begge sider af spændingen i én situation: de betaler to gange (pris), og
summen er for lav (risiko). Erkendelsen, læseren kan tage med sig uanset hvad:
*forsikringssummen er det højeste beløb, du kan få*.

**Offer** — gennemgang for besparelser og huller. Én handling:
"Få gennemgået mine forsikringer" → `/forsikringstjek?type=privat`.

---

## `/erhverv`

**Hook — tre muligheder**

1. Du får tre tilbud på en ny varevogn. Hvornår fik firmaets forsikringer sidst et modbud?
2. Firmaet er vokset. Er forsikringen?
3. Hvad koster firmaets forsikringer – og hvad betaler du selv, når værktøjet forsvinder fra bilen?

Valgt: **1**. Den beskriver en beslutning, ejeren allerede træffer, og bruger
ordet fra annoncen — modbud — i første linje.

**Story** — en tømrer med tre svende, to biler og mere værktøj end dengang.
Detaljen: grænsen for værktøj i bil. Bredden kommer i én sætning om frisøren,
vognmanden og konsulenten.

**Offer** — et modbud på de samme områder, som kan lægges ved siden af den
nuværende aftale. Én handling: "Få et modbud til mit firma" →
`/forsikringstjek?type=erhverv`.

---

## Højtlæsning — hvad der blev slettet

- "Vi kan hjælpe dig med begge." Fyld; siden viser det i stedet.
- "De fleste har ikke læst deres police." Påstand uden kilde → "en police, du sandsynligvis ikke har læst".
- "Uforpligtende" og "helt trygt". Generiske tryghedsløfter → "Du bestemmer selv, om du vil ændre noget."
- "Fem korte trin." Forkert for erhverv (syv trin) → "et par korte spørgsmål".
- En fjerde spørgsmålslinje på erhverv om arbejdsskade. Tre er nok til at vise metoden.
