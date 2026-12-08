/**
 * Short questions and answers at the point where visitors ask "why should I
 * trust you, and what happens if I give you my number?". Native <details>, so
 * it works without JavaScript and with a keyboard; the same text is sent as
 * FAQPage structured data.
 */
export type FaqItem = { q: string; a: string };

export function Faq({ heading, items }: { heading: string; items: FaqItem[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section aria-labelledby="faq-h" className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-content px-4 sm:px-6">
        <h2 id="faq-h" className="text-[1.875rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[2.25rem]">
          {heading}
        </h2>
        <div className="mt-8 divide-y divide-ink-100 border-y border-ink-100">
          {items.map((i) => (
            <details key={i.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[1.0625rem] font-bold text-navy marker:hidden">
                {i.q}
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border border-ink-200 text-ink-600 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-prose pb-5 text-body text-ink-600">{i.a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}
