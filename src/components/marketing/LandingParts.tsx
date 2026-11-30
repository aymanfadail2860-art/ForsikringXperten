import { Container } from "@/components/ui/Layout";
import { PillLink } from "./FunnelLinks";
import { Reveal } from "./original/Reveal";
import { CircleCheck, Clock } from "./original/Icons";
import type { CtaLocation } from "@/lib/analytics/events";
import { CALLBACK_ANCHOR, ctaBandDefaults } from "@/content/pageCopy";
import { cn } from "@/lib/utils/cn";

/** The original's green circle-check. */
export function CheckIcon({ className }: { className?: string }) {
  return <CircleCheck className={cn("size-4 shrink-0 text-success-500", className)} />;
}

export function SectionHeading({
  title,
  lead,
  center = false,
  className,
}: {
  title: string;
  lead?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(center ? "mx-auto max-w-xl text-center" : "max-w-2xl", className)}>
      <h2 className="text-[1.875rem] font-bold leading-[1.2] tracking-[-0.03em] sm:text-[2.25rem] sm:leading-[2.5rem]">
        {title}
      </h2>
      {lead ? <p className="mt-4 text-body text-ink-500">{lead}</p> : null}
    </div>
  );
}

/**
 * Hero of a landing page: eyebrow, headline, lead, two pills, and an optional
 * line under the main button saying what happens after the click.
 *
 * On phones (approved 2026-11-30): less space above the eyebrow, a 30px
 * headline, a 16px lead and 8px less between them, so the whole main button
 * sits above the cookie banner on a 375 × 635 screen. Unchanged from sm up.
 */
export function SegmentHero({
  eyebrow,
  headline,
  lead,
  primary,
  secondary,
}: {
  eyebrow: string;
  headline: string;
  lead: string;
  primary: { label: string; href: string; note?: string };
  secondary: { label: string; href: string };
}) {
  return (
    <section className="bg-hero-glow">
      <Container className="pt-8 pb-16 sm:pt-16 lg:py-24">
        <Reveal className="max-w-3xl">
          <p className="text-caption font-semibold uppercase tracking-[0.025em] text-accent-700">{eyebrow}</p>
          <h1 className="mt-4 text-[1.875rem] font-extrabold leading-[2.25rem] tracking-[-0.03em] hyphens-manual sm:text-[3rem] sm:leading-[3rem]">
            {headline}
          </h1>
          <p className="mt-4 max-w-2xl text-body leading-[1.625rem] text-ink-500 sm:mt-6 sm:text-[1.125rem] sm:leading-[1.75rem]">
            {lead}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-start">
            <div className="flex flex-col">
              <PillLink href={primary.href} label={primary.label} location="segment_hero" />
              {primary.note ? (
                <p className="mt-2 text-small text-ink-500 sm:max-w-xs">{primary.note}</p>
              ) : null}
            </div>
            <PillLink
              href={secondary.href}
              label={secondary.label}
              location="segment_hero"
              variant="secondary"
              primaryAction={false}
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/**
 * The original's navy CTA band: title, subtitle, "Book gratis gennemgang",
 * "Bliv ringet op" and two short facts.
 */
export function CtaBand({
  title = ctaBandDefaults.title,
  subtitle = ctaBandDefaults.subtitle,
  bookHref,
  bookLabel = ctaBandDefaults.primary,
  location = "segment_offer",
}: {
  title?: string;
  subtitle?: string;
  bookHref: string;
  /** The landing pages say "Start forsikringstjek"; the front page keeps the original. */
  bookLabel?: string;
  location?: CtaLocation;
}) {
  return (
    <section>
      <Container className="py-16">
        <Reveal className="surface-navy shadow-lift relative overflow-hidden rounded-[2rem] px-6 py-14 text-center on-dark sm:px-12">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-[1.875rem] font-bold leading-[1.2] tracking-[-0.03em] text-white sm:text-[2.25rem]">
              {title}
            </h2>
            <p className="mt-4 text-body text-white/80">{subtitle}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <PillLink href={bookHref} label={bookLabel} location={location} />
              <PillLink
                href={CALLBACK_ANCHOR}
                label={ctaBandDefaults.secondary}
                location={location}
                variant="onDark"
                primaryAction={false}
              />
            </div>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-caption text-white/70">
              <li className="inline-flex items-center gap-1.5">
                <CircleCheck className="size-3.5" /> {ctaBandDefaults.checks[0]}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" /> {ctaBandDefaults.checks[1]}
              </li>
            </ul>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
