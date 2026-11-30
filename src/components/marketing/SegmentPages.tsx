import { Container } from "@/components/ui/Layout";
import { CardLink, PillLink } from "./FunnelLinks";
import { CheckIcon, CtaBand, SectionHeading, SegmentHero } from "./LandingParts";
import { Reveal } from "./original/Reveal";
import { LeadForm } from "./original/LeadForm";
import { Target, TrendingDown, TriangleAlert } from "./original/Icons";
import {
  CALCULATOR_PRIVAT_HREF,
  CALLBACK_ANCHOR,
  FUNNEL_ERHVERV,
  FUNNEL_PRIVAT,
  erhvervCopy,
  privatCopy,
} from "@/content/pageCopy";

/**
 * /privat and /erhverv — the original's /privatforsikringer and
 * /erhvervsforsikringer, restored for review. Every booking button goes into
 * the forsikringstjek with the segment chosen; "Bliv ringet op" scrolls to
 * the form on the same page.
 */

export function PrivatPage() {
  const c = privatCopy;
  return (
    <>
      <SegmentHero
        eyebrow={c.eyebrow}
        headline={c.headline}
        lead={c.lead}
        primary={{ label: c.primary, href: FUNNEL_PRIVAT, note: c.primaryNote }}
        secondary={{ label: c.secondary, href: CALCULATOR_PRIVAT_HREF }}
      />

      <section>
        <Container className="py-20">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {c.products.map((p, i) => (
              <Reveal key={p.title} delay={(i % 3) * 90}>
                <article className="glass-card hover-lift h-full p-8">
                  <h2 className="text-[1.25rem] font-bold">{p.title}</h2>
                  <p className="mt-3 text-small text-ink-500">{p.desc}</p>
                  <p className="mt-5 inline-flex rounded-full bg-success-500/10 px-3 py-1 text-caption font-semibold text-success-500">
                    {p.saving}
                  </p>
                  <div className="mt-6">
                    <CardLink href={FUNNEL_PRIVAT} label={c.cardCta} location="segment_card" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-surface-muted/40 py-20">
        <Container width="content" className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading title={c.holes.heading} />
            <ul className="mt-8 space-y-4 text-small">
              {c.holes.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5" /> {item}
                </li>
              ))}
            </ul>
            <PillLink
              href={FUNNEL_PRIVAT}
              label={c.holes.cta}
              location="segment_offer"
              arrow={false}
              className="mt-8 h-12 px-6"
            />
          </Reveal>
          <Reveal delay={100} id="ring-op" className="scroll-mt-20">
            <LeadForm compact heading={c.form.heading} idPrefix="privat" formSource="ring_op_privat" leadType="privat" />
          </Reveal>
        </Container>
      </section>

      <CtaBand title={c.band.title} bookHref={FUNNEL_PRIVAT} bookLabel={c.primary} />
    </>
  );
}

export function ErhvervPage() {
  const c = erhvervCopy;
  return (
    <>
      <SegmentHero
        eyebrow={c.eyebrow}
        headline={c.headline}
        lead={c.lead}
        primary={{ label: c.primary, href: FUNNEL_ERHVERV, note: c.primaryNote }}
        secondary={{ label: c.secondary, href: CALLBACK_ANCHOR }}
      />

      <section id="brancher" className="scroll-mt-20">
        <Container className="py-20">
          <Reveal>
            <SectionHeading title={c.industries.heading} lead={c.industries.lead} />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {c.industries.items.map((i, n) => (
              <Reveal key={i.title} delay={(n % 3) * 90}>
                <article className="glass-card hover-lift h-full p-8">
                  <h3 className="text-[1.25rem] font-bold">{i.title}</h3>
                  <dl className="mt-5 space-y-4 text-small">
                    <div>
                      <dt className="inline-flex items-center gap-1.5 font-semibold">
                        <TriangleAlert className="size-4 text-accent-700" /> Typiske risici
                      </dt>
                      <dd className="mt-1 text-ink-500">{i.risks}</dd>
                    </div>
                    <div>
                      <dt className="inline-flex items-center gap-1.5 font-semibold">
                        <Target className="size-4 text-accent-700" /> Typiske fejl
                      </dt>
                      <dd className="mt-1 text-ink-500">{i.mistakes}</dd>
                    </div>
                    <div>
                      <dt className="inline-flex items-center gap-1.5 font-semibold">
                        <TrendingDown className="size-4 text-success-500" /> Besparelse
                      </dt>
                      <dd className="mt-1 text-ink-500">{i.saving}</dd>
                    </div>
                  </dl>
                  <PillLink
                    href={FUNNEL_ERHVERV}
                    label={c.industries.cardCta}
                    location="segment_card"
                    primaryAction={false}
                    arrow={false}
                    className="mt-6 h-9 px-4 text-small"
                  />
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-surface-muted/40 py-20">
        <Container width="content" className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading title={c.method.heading} />
            <ol className="mt-8 space-y-5 text-small">
              {c.method.steps.map((step, n) => (
                <li key={step} className="flex gap-4">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy text-caption font-bold text-white">
                    {n + 1}
                  </span>
                  <span className="text-ink-500">{step}</span>
                </li>
              ))}
            </ol>
            <PillLink
              href={FUNNEL_ERHVERV}
              label={c.method.cta}
              location="segment_offer"
              arrow={false}
              className="mt-8 h-12 px-6"
            />
          </Reveal>
          <Reveal delay={100} id="ring-op" className="scroll-mt-20">
            <LeadForm
              compact
              business
              heading={c.form.heading}
              cta={c.form.cta}
              idPrefix="erhverv"
              formSource="ring_op_erhverv"
              leadType="erhverv"
            />
          </Reveal>
        </Container>
      </section>

      <CtaBand title={c.band.title} subtitle={c.band.subtitle} bookHref={FUNNEL_ERHVERV} bookLabel={c.primary} />
    </>
  );
}
