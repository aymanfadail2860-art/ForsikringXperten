# Fjernet eller omskrevet indhold (natarbejdet 2026-12-08)

Fjernet med ejerens mandat: "Du må erstatte udokumenterede påstande med ærlig tekst." Alt kan genindføres, når der findes dokumentation. Tidligere tekst ligger i git-historikken; udgangspunktet er commit `6a3486f`.

| Fjernet | Hvor | Hvorfor | Erstattet af |
|---|---|---|---|
| 4,9/5 i bedømmelse, 500+ / 5.000+ kunder | Forsidens tal-række og sparekort | Ingen kilde | Ingen tal. Tilliden bæres af regneeksemplet, forløbet og FAQ'en. |
| "Gns. besparelse 4.300 kr.", "−27 %", søjlediagram | Sparekortet under forsidens top | Opfundne tal | Kortet er fjernet. "Eksempel – tænkte tal" sammenligner pris og selvrisiko og er tydeligt mærket. |
| Selskabsnavne i en logorække | Forsiden | Ingen aftale om at vise dem | Fjernet |
| Kundecitater og cases med beløb | Forsiden ("Kunder der allerede sparer") | Ikke dokumenterede kunder | Fjernet fra forsiden. /cases findes stadig, men linkes ikke fra menuen. |
| Gammel beregner (grundpræmier, 9–27 % besparelse) | Forsiden #beregner | Opfundet grundlag | Pristjekket på kundens egne beløb med et mærket regneeksempel |
| "Typisk besparelse: …" på produkt- og branchekort | /privat, /erhverv | Ingen kilde | Produktlinks med en beskrivelse af, hvad der tjekkes, og konkrete spørgsmål pr. branche |
| "Certificeret forsikringsrådgiver", "Svar inden for 24 timer", "100 % gratis", "GDPR-sikker databehandling" | Footerens "Tryghed", forsidens tillidsliste og CTA-bånd | Ikke dokumenteret | "Ingen binding", "Du bestemmer selv, om du vil ændre noget", "Vi ringer kun om din henvendelse" og "Krypteret forbindelse (HTTPS)" |
| "Spar op til 35 %", "8–35 %", "gratis" i title/description på /, /privat og /erhverv | Metadata | Ikke dokumenteret | Nye titler og beskrivelser uden løfte om besparelse (se `src/content/sider.ts`) |
| +45 70 12 34 56, kontakt@forsikringxperten.dk | Footer og den runde "Ring til os" i sticky-baren | Pladsholdere: nummeret er ikke bekræftet, og domænet er ikke registreret | Footeren har linket "Bliv ringet op af en rådgiver" til formularen, og sticky-baren har kun knappen til pristjekket. Telefon og mail vises automatisk, når de udfyldes i `originalContact`. |
| "CVR 00000000" | Copyright-linjen i footeren | Ikke et CVR-nummer | "ForsikringsXperten · Forsikringsformidling". CVR skal udfyldes før offentlig trafik. |
| Menupunkterne "Beregn besparelse" og "Kundehistorier" | Header og footer | Pegede på fjernede sektioner | "Pristjek" (/#pristjek) og "Brancher" |
| Erhvervsformularens knap "Kontakt mig om erhverv" | /erhverv | Ensretning | "Ring mig op", samme tekst overalt |

Brandnavnet vises nu som **ForsikringsXperten** (som ejeren skriver det) i sidetitler, menu, footer og politiksider. Ændret er `siteName`. Det juridiske navn (`legalName`) og samtykketeksten i forsikringstjekket er ikke ændret. Begge afventer navnet fra CVR-registret.
