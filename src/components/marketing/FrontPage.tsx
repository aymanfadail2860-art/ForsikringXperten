import Image from "next/image";
import { Container } from "@/components/ui/Layout";
import { PillLink } from "./FunnelLinks";
import { CheckIcon, CtaBand, SectionHeading } from "./LandingParts";
import { Reveal } from "./original/Reveal";
import { Counter } from "./original/Counter";
import { LeadForm } from "./original/LeadForm";
import { SavingsCalculator } from "./original/SavingsCalculator";
import {
  BadgeCheck,
  Building,
  CalendarCheck,
  Clock,
  FileSearch,
  Lock,
  PhoneCall,
  Quote,
  Star,
  TrendingDown,
  Users,
} from "./original/Icons";
import {
  CALLBACK_ANCHOR,
  FUNNEL,
  customerCases,
  frontCopy,
  frontHooks,
  testimonials,
  trustList,
  type FrontVariant,
} from "@/content/pageCopy";

/**
 * The front page — the Lovable original, section by section, restored for the
 * owner's review (see docs/overdragelse.md, "Arbejdsaftale").
 *
 *   hero · stats + names · Sådan fungerer det · Beregn din besparelse ·
 *   Rådgivning du kan stole på · Vi rådgiver privat og erhverv ·
 *   Kunder der allerede sparer · Bliv ringet op af en ekspert · CTA band
 *
 * Privat and Erhverv lead to /privat and /erhverv. "Book gratis gennemgang"
 * goes into the forsikringstjek; "Bliv ringet op" scrolls to the form below.
 * "/" and "/forside-b" differ only in the headline.
 */
const tileIcons = { star: Star, users: Users, building: Building } as const;
const stepIcons = { file: FileSearch, trend: TrendingDown, calendar: CalendarCheck } as const;
const trustIcons = { badge: BadgeCheck, lock: Lock, clock: Clock, users: Users } as const;

export function FrontPage({ variant = "a" }: { variant?: FrontVariant }) {
  const c = frontCopy;
  return (
    <>
      {/* Hero */}
      <section className="bg-hero-glow relative overflow-hidden">
        <Container className="grid gap-12 pb-20 pt-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-28 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-100 bg-surface/70 px-3 py-1.5 text-caption font-semibold backdrop-blur">
              <Star className="size-3.5 fill-accent-600 text-accent-700" />
              {c.badge}
            </span>
            <h1 className="mt-6 text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[3rem] lg:text-[3.75rem]">
              {frontHooks[variant]}
            </h1>
            <p className="mt-6 max-w-xl text-[1.125rem] leading-[1.75rem] text-ink-500">{c.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <PillLink href={FUNNEL} label={c.primary} location="hero" />
              <PillLink
                href={CALLBACK_ANCHOR}
                label={c.secondary}
                location="hero"
                variant="secondary"
                primaryAction={false}
                icon={<PhoneCall className="size-4" />}
              />
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-small text-ink-500">
              {c.checks.map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckIcon /> {t}
                </li>
              ))}
            </ul>
          </div>

        </Container>
      </section>

      {/*
        The savings card, moved out of the hero on preview (owner's yes,
        2026-12-07) so the hero's right half can hold the meeting photo.
        Same content, shown once, directly under the top section.
      */}
      <section aria-label="Eksempel på besparelse" className="relative">
        <Container className="pb-16 pt-4 lg:pb-32 lg:pt-6">
          <div className="mx-auto max-w-xl">
            <div className="relative">
              <div className="glass-card float-slow relative z-10 p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-caption font-medium text-ink-500">{c.card.label}</p>
                    <p className="mt-1 text-[2.25rem] font-extrabold text-accent-700">
                      <Counter value={c.card.value} suffix={c.card.suffix} />
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-500/10 px-2.5 py-1 text-caption font-semibold text-success-500">
                    <TrendingDown className="size-3.5" /> {c.card.trend}
                  </span>
                </div>
                <div aria-hidden="true" className="mt-6 flex h-28 items-end gap-2">
                  {c.card.bars.map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className={
                        i === c.card.bars.length - 1
                          ? "flex-1 rounded-t-md bg-accent-600"
                          : "flex-1 rounded-t-md bg-sky-soft"
                      }
                    />
                  ))}
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {c.card.tiles.map((t) => {
                    const Icon = tileIcons[t.icon as keyof typeof tileIcons];
                    return (
                      <div key={t.label} className="rounded-xl bg-surface-muted p-3 text-center">
                        <Icon className="mx-auto size-4 text-ink-500" />
                        <p className="mt-1 text-small font-bold">
                          <Counter value={t.value} decimals={t.decimals} suffix={t.suffix} />
                        </p>
                        <p className="text-[0.6875rem] text-ink-500">{t.label}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-ink-100 pt-4 text-[0.6875rem] font-medium text-ink-500">
                  {c.card.badges.map((b) => (
                    <span key={b} className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1">
                      <BadgeCheck className="size-3" /> {b}
                    </span>
                  ))}
                </div>
              </div>
              <Image
                src={c.card.image.src}
                alt={c.card.image.alt}
                width={1024}
                height={1024}
                priority
                className="shadow-lift absolute -bottom-24 -right-6 hidden aspect-square w-48 rounded-3xl object-cover ring-4 ring-canvas lg:block"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Stats and names */}
      <section className="border-y border-ink-100 bg-surface/60">
        <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {c.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="text-center">
              <p className="text-[1.875rem] font-extrabold sm:text-[2.25rem]">
                <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-small text-ink-500">{s.label}</p>
            </Reveal>
          ))}
        </Container>
        <Container className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-ink-100 py-8 text-small font-semibold text-ink-500">
          {c.logos.map((name) => (
            <span key={name} className="opacity-60 transition-opacity hover:opacity-100">
              {name}
            </span>
          ))}
        </Container>
      </section>

      {/* Sådan fungerer det */}
      <section>
        <Container className="py-20">
          <Reveal>
            <SectionHeading title={c.steps.heading} lead={c.steps.lead} />
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {c.steps.items.map((s, i) => {
              const Icon = stepIcons[s.icon as keyof typeof stepIcons];
              return (
                <Reveal key={s.title} delay={i * 100}>
                  <article className="glass-card hover-lift h-full p-8">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-sky-soft text-navy">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-5 text-[1.125rem] font-bold">{s.title}</h3>
                    <p className="mt-2 text-small text-ink-500">{s.text}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <div className="mt-10 flex justify-center">
            <PillLink href={FUNNEL} label={c.steps.cta} location="process" />
          </div>
        </Container>
      </section>

      {/* Beregn din besparelse */}
      <section id="beregner" className="scroll-mt-20 bg-surface-muted/40 py-20">
        <Container width="content">
          <Reveal className="mb-10">
            <SectionHeading title={c.calculator.heading} lead={c.calculator.lead} center />
          </Reveal>
          <Reveal>
            <SavingsCalculator />
          </Reveal>
        </Container>
      </section>

      {/* Rådgivning du kan stole på */}
      <section>
        <Container className="grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading title={c.trust.heading} />
            <p className="mt-4 text-body text-ink-500">{c.trust.lead}</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {trustList.map((t) => (
                <li key={t} className="inline-flex items-start gap-2 text-small">
                  <CheckIcon className="mt-0.5" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <PillLink href={FUNNEL} label={c.trust.primary} location="hero" arrow={false} className="h-12 px-6" />
              <PillLink
                href="/om"
                label={c.trust.secondary}
                location="hero"
                variant="secondary"
                primaryAction={false}
                className="h-12 px-6"
              />
            </div>
          </Reveal>
          <Reveal delay={120} className="grid gap-4 sm:grid-cols-2">
            {c.trust.tiles.map((t) => {
              const Icon = trustIcons[t.icon as keyof typeof trustIcons];
              return (
                <div key={t.title} className="glass-card hover-lift p-6">
                  <Icon className="size-5 text-accent-700" />
                  <h3 className="mt-4 text-body font-semibold">{t.title}</h3>
                  <p className="mt-1 text-small text-ink-500">{t.text}</p>
                </div>
              );
            })}
          </Reveal>
        </Container>
      </section>

      {/* Vi rådgiver privat og erhverv */}
      <section className="bg-surface-muted/40 py-20">
        <Container>
          <Reveal>
            <SectionHeading title={c.segments.heading} lead={c.segments.lead} />
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {(["privat", "erhverv"] as const).map((key, i) => {
              const seg = c.segments[key];
              return (
                <Reveal key={key} delay={i * 100}>
                  <div className="glass-card hover-lift h-full p-8">
                    <h3 className="text-[1.5rem] font-bold">{seg.title}</h3>
                    <p className="mt-2 text-small text-ink-500">{seg.detail}</p>
                    <ul className="mt-6 grid grid-cols-2 gap-2 text-small">
                      {seg.items.map((item) => (
                        <li key={item} className="inline-flex items-center gap-1.5">
                          <CheckIcon /> {item}
                        </li>
                      ))}
                    </ul>
                    <PillLink
                      href={seg.href}
                      label={seg.cta}
                      location="hero_starter"
                      primaryAction={false}
                      className="mt-8 h-12 px-6"
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Kunder der allerede sparer */}
      <section id="kundehistorier" className="scroll-mt-20">
        <Container className="py-20">
          <Reveal>
            <SectionHeading title={c.stories.heading} lead={c.stories.lead} />
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 90}>
                <figure className="glass-card hover-lift h-full p-8">
                  <Quote className="size-6 text-accent-700" />
                  <blockquote className="mt-4 text-small leading-relaxed">{t.quote}</blockquote>
                  <figcaption className="mt-6 text-small font-semibold">
                    {t.name}
                    <span className="block text-caption font-normal text-ink-500">{t.role}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {customerCases.slice(0, 3).map((k, i) => (
              <Reveal key={k.name} delay={i * 90}>
                <article className="glass-card hover-lift h-full p-8">
                  <span className="text-caption font-semibold text-ink-500">{k.segment}</span>
                  <h3 className="mt-1 text-[1.125rem] font-bold">{k.name}</h3>
                  <p className="mt-4 text-small text-ink-500">
                    <strong className="text-ink-900">Udfordring:</strong> {k.challenge}
                  </p>
                  <p className="mt-2 text-small text-ink-500">
                    <strong className="text-ink-900">Løsning:</strong> {k.solution}
                  </p>
                  <p className="mt-4 text-[1.5rem] font-extrabold text-accent-700">{k.saving}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <PillLink
              href="/cases"
              label={c.stories.cta}
              location="hero"
              variant="secondary"
              primaryAction={false}
              arrow
              className="h-12 px-6"
            />
          </div>
        </Container>
      </section>

      {/* Bliv ringet op af en ekspert */}
      <section className="bg-surface-muted/40 py-20">
        <Container width="content" className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading title={c.callback.heading} />
            <p className="mt-4 text-body text-ink-500">{c.callback.lead}</p>
            <ul className="mt-8 space-y-3 text-small">
              {c.callback.points.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5" /> {p}
                </li>
              ))}
            </ul>
          </Reveal>
          {/* "Bliv ringet op" lands on the form itself, not on the text above it. */}
          <Reveal delay={100} id="ring-op" className="scroll-mt-20">
            <LeadForm compact idPrefix="front" formSource="ring_op_forside" askSegment />
          </Reveal>
        </Container>
      </section>

      <CtaBand bookHref={FUNNEL} location="footer_cta" />
    </>
  );
}
