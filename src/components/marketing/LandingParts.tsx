import type { ReactNode } from "react";
import { Container } from "@/components/ui/Layout";
import { PillLink } from "./FunnelLinks";
import type { CtaLocation } from "@/lib/analytics/events";
import { cn } from "@/lib/utils/cn";

/**
 * Shared pieces of the front page and the two landing pages, measured against
 * the Lovable reference (390 and 1440 px):
 *   h1      36/38 px on a phone, 48–60 px on desktop, weight 800, −0.03em
 *   h2      30 px → 36/40 px, weight 700
 *   lead    18/28 px, muted
 *   buttons 56 px pills; cards 24 px radius, white on a pale blue-grey band
 */

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 18" fill="none" className={cn("size-[18px] shrink-0 text-success-500", className)}>
      <circle cx="9" cy="9" r="7.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="m6 9.3 2 2 4-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckRow({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2 text-small text-ink-500 sm:text-[0.9375rem]">
          <CheckIcon />
          {item}
        </li>
      ))}
    </ul>
  );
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
    <div className={cn(center && "mx-auto text-center", "max-w-2xl", className)}>
      <h2 className="text-[1.875rem] font-bold leading-[1.15] tracking-[-0.03em] sm:text-[2.25rem] sm:leading-[2.5rem]">
        {title}
      </h2>
      {lead ? <p className="mt-3 text-body text-ink-500 sm:text-[1.0625rem]">{lead}</p> : null}
    </div>
  );
}

/** Hero of a landing page: orange eyebrow, large headline, lead, two pills. */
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
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}) {
  return (
    <section className="bg-hero-glow">
      <Container className="pb-16 pt-14 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
        <p className="text-caption font-semibold uppercase tracking-[0.06em] text-accent-700">{eyebrow}</p>
        <h1 className="mt-4 max-w-[46rem] text-[2.25rem] font-extrabold leading-[2.5rem] tracking-[-0.03em] hyphens-manual sm:text-[3rem] sm:leading-[3rem]">
          {headline}
        </h1>
        <p className="mt-5 max-w-[42rem] text-[1.125rem] leading-[1.75rem] text-ink-500">{lead}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <PillLink href={primary.href} label={primary.label} location="segment_hero" />
          <PillLink
            href={secondary.href}
            label={secondary.label}
            location="segment_hero"
            variant="secondary"
          />
        </div>
      </Container>
    </section>
  );
}

/**
 * The offer, in the place where the reference has its call-me-back form: what
 * you get, what happens next, and one orange button into the funnel with the
 * segment already chosen. The funnel itself is unchanged.
 */
export function OfferCard({
  title,
  lead,
  steps,
  cta,
  footnote,
}: {
  title: string;
  lead: string;
  steps: string[];
  cta: { label: string; href: string };
  footnote: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-ink-100 bg-surface p-6 shadow-[0_24px_60px_-30px_rgb(16_40_77/0.3)] sm:p-8">
      <h3 className="text-[1.25rem] font-bold tracking-[-0.02em]">{title}</h3>
      <p className="mt-1.5 text-small text-ink-500">{lead}</p>
      <ol className="mt-6 space-y-3">
        {steps.map((step, i) => (
          <li key={step} className="flex items-center gap-3 rounded-2xl bg-surface-muted px-4 py-3.5">
            <span
              aria-hidden="true"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-caption font-bold text-white"
            >
              {i + 1}
            </span>
            <span className="text-[0.9375rem] font-medium text-ink-800">{step}</span>
          </li>
        ))}
      </ol>
      <PillLink
        href={cta.href}
        label={cta.label}
        location="segment_offer"
        arrow={false}
        className="mt-6 w-full"
      />
      <p className="mt-3 text-center text-caption text-ink-500">{footnote}</p>
    </div>
  );
}

/** The navy rounded band that closes each landing page. */
export function ClosingBand({
  heading,
  lead,
  cta,
  location = "segment_offer",
}: {
  heading: string;
  lead: string;
  cta: { label: string; href: string };
  location?: CtaLocation;
}) {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="rounded-[1.75rem] bg-[linear-gradient(135deg,#163a6e,#10284d)] px-6 py-12 text-center shadow-[0_30px_60px_-30px_rgb(16_40_77/0.6)] on-dark sm:px-10 sm:py-16">
          <h2 className="mx-auto max-w-[22ch] text-[1.75rem] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[2.25rem]">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-body text-ink-200">{lead}</p>
          <div className="mt-8 flex justify-center">
            <PillLink href={cta.href} label={cta.label} location={location} className="w-full sm:w-auto" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function Band({ children, tint = false, id }: { children: ReactNode; tint?: boolean; id?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-16 sm:py-24", tint && "bg-surface-muted/70")}>
      <Container>{children}</Container>
    </section>
  );
}
