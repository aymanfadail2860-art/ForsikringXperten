import { CardLink, PillLink } from "./FunnelLinks";
import { Band, CheckIcon, ClosingBand, OfferCard, SectionHeading, SegmentHero } from "./LandingParts";
import { ctaLabels, erhvervCopy, privatCopy } from "@/content/pageCopy";
import { segmentCta } from "@/config/cta";

/**
 * The two landing pages, after the reference's /privatforsikringer and
 * /erhvervsforsikringer. Each works for a visitor straight from an ad and
 * reads in three movements:
 *
 *   the question     hero
 *   the recognition  what we look at, policy by policy or industry by industry,
 *                    and the holes we look for
 *   the offer        what happens next, and the button into the funnel with
 *                    the segment already chosen
 */

export function PrivatPage() {
  const c = privatCopy;
  const cta = { label: ctaLabels.privat, href: segmentCta.private.href };
  return (
    <>
      <SegmentHero eyebrow={c.eyebrow} headline={c.headline} lead={c.lead} primary={cta} secondary={c.secondary} />

      <Band>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.products.map((p) => (
            <li
              key={p.title}
              className="flex flex-col rounded-[1.5rem] border border-ink-100 bg-surface p-6 shadow-[0_20px_50px_-35px_rgb(16_40_77/0.35)] sm:p-7"
            >
              <h2 className="text-[1.1875rem] font-bold tracking-[-0.02em]">{p.title}</h2>
              <p className="mt-2 text-small leading-[1.5rem] text-ink-500">{p.body}</p>
              <CardLink href={cta.href} label={ctaLabels.check} location="segment_card" className="mt-auto pt-6" />
            </li>
          ))}
        </ul>
      </Band>

      <Band tint id="huller">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading title={c.holes.heading} />
            <ul className="mt-7 space-y-3.5">
              {c.holes.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[0.9375rem] text-ink-700 sm:text-body">
                  <CheckIcon className="mt-[3px]" />
                  {item}
                </li>
              ))}
            </ul>
            <PillLink href={cta.href} label={cta.label} location="segment_offer" arrow={false} className="mt-8 hidden lg:inline-flex" />
          </div>
          <OfferCard {...c.offer} cta={cta} />
        </div>
      </Band>

      <ClosingBand heading={c.band.heading} lead={c.band.lead} cta={cta} />
    </>
  );
}

export function ErhvervPage() {
  const c = erhvervCopy;
  const cta = { label: ctaLabels.erhverv, href: segmentCta.business.href };
  return (
    <>
      <SegmentHero eyebrow={c.eyebrow} headline={c.headline} lead={c.lead} primary={cta} secondary={c.secondary} />

      <Band id="brancher">
        <SectionHeading title={c.industries.heading} lead={c.industries.lead} />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.industries.items.map((i) => (
            <li
              key={i.title}
              className="flex flex-col rounded-[1.5rem] border border-ink-100 bg-surface p-6 shadow-[0_20px_50px_-35px_rgb(16_40_77/0.35)] sm:p-7"
            >
              <h3 className="text-[1.1875rem] font-bold tracking-[-0.02em]">{i.title}</h3>
              <dl className="mt-4 space-y-4 text-small leading-[1.45rem]">
                <div>
                  <dt className="flex items-center gap-2 font-semibold text-ink-900">
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 text-accent-600">
                      <path d="M8 2.2 1.8 13h12.4L8 2.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                      <path d="M8 6.5v3M8 11.3v.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                    Typiske risici
                  </dt>
                  <dd className="mt-1 text-ink-500">{i.risks}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 font-semibold text-ink-900">
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 text-accent-600">
                      <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.4" />
                      <path d="m5.8 5.8 4.4 4.4M10.2 5.8l-4.4 4.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                    Typiske fejl
                  </dt>
                  <dd className="mt-1 text-ink-500">{i.mistakes}</dd>
                </div>
              </dl>
              <div className="mt-auto pt-6">
                <PillLink
                  href={cta.href}
                  label={ctaLabels.branch}
                  location="segment_card"
                  primaryAction={false}
                  arrow={false}
                  className="h-9 px-4 text-caption"
                />
              </div>
            </li>
          ))}
        </ul>
      </Band>

      <Band tint>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading title={c.method.heading} />
            <ol className="mt-7 space-y-4">
              {c.method.steps.map((step, n) => (
                <li key={step} className="flex items-start gap-3 text-[0.9375rem] text-ink-700 sm:text-body">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-caption font-bold text-white"
                  >
                    {n + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <PillLink href={cta.href} label={cta.label} location="segment_offer" arrow={false} className="mt-8 hidden lg:inline-flex" />
          </div>
          <OfferCard {...c.offer} cta={cta} />
        </div>
      </Band>

      <ClosingBand heading={c.band.heading} lead={c.band.lead} cta={cta} />
    </>
  );
}
