import { Container, Section } from "@/components/ui/Layout";

/**
 * What happens after the tap. The visitor's question on the front page is
 * not "how does the company work" but "what am I agreeing to if I press
 * that button" — so the steps are written from their side, and the second
 * one says plainly that a person gets in touch.
 *
 * It is a real sequence, so it is numbered. The title used to hyphenate as
 * "bestem-mer" on a phone; it is now short enough not to.
 */
const steps = [
  {
    title: "Fem korte trin",
    body: "Om dig eller firmaet, og hvilke forsikringer du har i dag. Det tager et par minutter, og der er intet forsikringssprog.",
  },
  {
    title: "En rådgiver kontakter dig",
    body: "Som du selv vælger: et opkald, en tid i kalenderen eller en e-mail. I aftaler sammen, hvilke policer der skal læses.",
  },
  {
    title: "Du får det at vide på dansk",
    body: "Hvad der står, hvad der mangler, og hvor du måske betaler for det samme to gange. Til et firma følger et modbud, når det giver mening.",
  },
  {
    title: "Du bestemmer selv",
    body: "Vil du ændre noget, hjælper vi med det. Vil du lade det være, er det også et resultat.",
  },
];

export function ProcessSection() {
  return (
    <Section tone="surface" id="saadan-fungerer-det" className="py-12 sm:py-20">
      <Container width="content">
        <h2 className="max-w-xl text-[1.75rem] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[2.5rem]">
          Det sker der, når du har trykket
        </h2>

        <ol className="mt-8 grid gap-x-10 sm:grid-cols-2">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-t border-ink-100 py-5"
            >
              <span
                aria-hidden="true"
                className="font-display text-h3 font-extrabold tabular-nums text-accent-600"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-body-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-body text-ink-600">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
