import { Container } from "@/components/ui/Layout";
import { PillLink } from "./FunnelLinks";
import { Band, CheckIcon, CheckRow, SectionHeading } from "./LandingParts";
import { frontCopy, frontHooks, heroChecks, type FrontVariant } from "@/content/pageCopy";

/**
 * The front page: the Lovable hero and its "Vi rådgiver privat og erhverv"
 * cards, and nothing else before the footer.
 *
 * The hero's two buttons are the two ways on — Privat and Erhverv — so the
 * segment is chosen here once and carried into the funnel by the landing
 * page. "/" and "/forside-b" differ only in the headline (`frontHooks`).
 */
export function FrontPage({ variant = "a" }: { variant?: FrontVariant }) {
  const { card, segments } = frontCopy;
  return (
    <>
      <section className="bg-hero-glow">
        <Container className="pb-14 pt-12 sm:pb-20 sm:pt-16 lg:pb-[4.5rem] lg:pt-[4.5rem]">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-ink-100 bg-surface/80 px-3.5 py-1.5 text-small font-semibold text-ink-900 shadow-xs">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 text-accent-500" fill="none">
                  <path d="M8 1.5 2.8 3.4v4.2c0 3 2 5.3 5.2 6.6 3.2-1.3 5.2-3.6 5.2-6.6V3.4L8 1.5Z" fill="currentColor" />
                </svg>
                {frontCopy.badge}
              </p>
              <h1 className="mt-6 max-w-[15ch] text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.03em] hyphens-manual sm:text-[3rem] lg:text-[3.75rem]">
                {frontHooks[variant]}
              </h1>
              <p className="mt-6 max-w-[36rem] text-[1.125rem] leading-[1.75rem] text-ink-500">
                {frontCopy.lead}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PillLink
                  href={frontCopy.buttons.privat.href}
                  label={frontCopy.buttons.privat.label}
                  location="hero_starter"
                  primaryAction={false}
                />
                <PillLink
                  href={frontCopy.buttons.erhverv.href}
                  label={frontCopy.buttons.erhverv.label}
                  location="hero_starter"
                  variant="secondary"
                />
              </div>
              <CheckRow items={heroChecks} className="mt-7" />
            </div>

            {/* The card: a rising yearly price, and the three things we check. */}
            <figure className="rounded-[1.75rem] border border-ink-100 bg-surface p-6 shadow-[0_40px_80px_-40px_rgb(16_40_77/0.35)] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <figcaption className="text-small text-ink-500">{card.title}</figcaption>
                <span className="rounded-full bg-success-50 px-2.5 py-1 text-caption font-semibold text-success-700">
                  Eksempel
                </span>
              </div>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-[2.25rem] font-extrabold tracking-[-0.03em] text-accent-600 sm:text-[2.5rem]">
                  {card.value}
                </span>
                <span className="text-small text-ink-500">{card.valueNote}</span>
              </p>
              <div aria-hidden="true" className="mt-6 flex h-24 items-end gap-2 sm:h-28 sm:gap-3">
                {card.bars.map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className={
                      i === card.bars.length - 1
                        ? "flex-1 rounded-t-xl bg-accent-500"
                        : "flex-1 rounded-t-xl bg-sky-soft"
                    }
                  />
                ))}
              </div>
              <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
                {card.tiles.map((t) => (
                  <li key={t.label} className="rounded-2xl bg-surface-muted px-2 py-3.5 text-center sm:px-3">
                    <span className="block text-small font-bold text-ink-900 sm:text-body">{t.label}</span>
                    <span className="mt-0.5 block text-caption text-ink-500">{t.detail}</span>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </Container>
      </section>

      <Band tint>
        <SectionHeading title={segments.heading} lead={segments.lead} />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {(["privat", "erhverv"] as const).map((key) => {
            const seg = segments[key];
            const btn = frontCopy.buttons[key];
            return (
              <div
                key={key}
                className="rounded-[1.5rem] border border-ink-100 bg-surface p-6 shadow-[0_20px_50px_-35px_rgb(16_40_77/0.35)] sm:p-8"
              >
                <h3 className="text-[1.375rem] font-bold tracking-[-0.02em]">{seg.title}</h3>
                <p className="mt-1.5 text-small text-ink-500">{seg.detail}</p>
                <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {seg.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-[0.9375rem] text-ink-700">
                      <CheckIcon />
                      {item}
                    </li>
                  ))}
                </ul>
                <PillLink
                  href={btn.href}
                  label={btn.label}
                  location="hero_starter"
                  primaryAction={false}
                  className="mt-7 h-11 px-6 text-small"
                />
              </div>
            );
          })}
        </div>
      </Band>
    </>
  );
}
