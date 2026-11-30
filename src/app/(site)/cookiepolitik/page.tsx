import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { activeTrackingPartners, type TrackingPartner } from "@/lib/analytics/partners";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Cookiepolitik",
  description:
    "Hvilke cookies bruger Forsikringxperten, hvad bruges de til, og hvordan ændrer du dit samtykke?",
  path: "/cookiepolitik",
});

/** One line per active service: name, who receives the data, purpose, storage. */
const describe = (p: TrackingPartner) =>
  `${p.name} (${p.company}): ${p.purpose} ${p.storage}`;

/**
 * The partner list is built from the services actually switched on
 * (src/lib/analytics/partners.ts) — the same list the cookie banner shows.
 */
function partnerSection(): LegalSection {
  const { statistics, marketing } = activeTrackingPartners();
  return {
    heading: "Tjenester og partnere, der er slået til",
    paragraphs: [
      "Listen viser de tjenester, der er slået til på hjemmesiden lige nu. Ingen af dem indlæses, før du har sagt ja til den kategori, de hører under.",
    ],
    bullets: [
      ...(statistics.length
        ? statistics.map((p) => `Statistik — ${describe(p)}`)
        : ["Statistik — ingen tjenester er slået til."]),
      ...marketing.map((p) => `Markedsføring — ${describe(p)}`),
    ],
  };
}

export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Cookiepolitik"
      intro="Her kan du se, hvilke typer cookies vi bruger, hvad de bruges til, og hvordan du ændrer dit valg."
      updated="2026-11-30"
      reviewNotice="Beskrivelsen af kategorierne og listen over tjenester svarer til, hvordan samtykkeløsningen og de aktive tjenester faktisk fungerer. Teksten er endnu ikke gennemgået juridisk."
      sections={[
        {
          heading: "Hvad er cookies?",
          paragraphs: [
            "Cookies er små tekstfiler, der gemmes i din browser. De bruges blandt andet til at få en hjemmeside til at fungere, til at måle brugen af den og til at målrette annoncer.",
          ],
        },
        {
          heading: "Nødvendige cookies",
          paragraphs: [
            "Disse er nødvendige for, at hjemmesiden virker. De husker blandt andet dit cookievalg og gør, at formularerne kan indsendes sikkert.",
            "De kan ikke fravælges, fordi siden ikke fungerer uden dem. De bruges ikke til at følge dig på tværs af hjemmesider.",
          ],
        },
        {
          heading: "Statistik",
          paragraphs: [
            "Statistik hjælper os med at se, hvilke sider der bliver brugt, og hvor folk falder fra i forsikringstjekket. Det bruger vi til at gøre siden bedre.",
            "Statistikværktøjer indlæses først, når du har givet samtykke til kategorien.",
          ],
        },
        {
          heading: "Markedsføring",
          paragraphs: [
            "Markedsføringscookies bruges til at måle effekten af annoncer og til at vise relevante annoncer på andre platforme.",
            "De indlæses først, når du har givet samtykke til kategorien.",
          ],
        },
        partnerSection(),
        {
          heading: "Sådan ændrer du dit valg",
          paragraphs: [
            "Du kan til enhver tid ændre dit samtykke ved at klikke på “Cookieindstillinger” nederst på siden. Trækker du samtykket til markedsføring tilbage, sletter vi den gemte kampagnesporing og Metas cookies i din browser, og der sendes ikke længere noget til Meta.",
            "Du kan også slette cookies i din browsers indstillinger. Så bliver du spurgt igen, næste gang du besøger siden.",
          ],
        },
        {
          heading: "Hvad sker der, hvis du siger nej?",
          paragraphs: [
            "Så indlæses hverken statistik- eller markedsføringsværktøjer. Hjemmesiden og forsikringstjekket fungerer præcis som ellers — vi kan bare ikke se, hvordan siden bliver brugt.",
          ],
        },
      ]}
    />
  );
}
