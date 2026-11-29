import { Container } from "@/components/ui/Layout";
import { PolicySlip } from "./PolicySlip";
import { FunnelButton, OfferReviewLink } from "./FunnelLinks";
import type { LandingCopy } from "@/content/pageCopy";
import { cn } from "@/lib/utils/cn";

/**
 * A segment landing page: /privat or /erhverv.
 *
 * Written to work for a visitor who arrives straight from an ad and has never
 * seen the front page. It reads top to bottom as one argument: the question
 * the reader already has, one situation that makes it real (with the policy
 * line an advisor would stop at, and the questions they would ask), and what
 * happens if you want the same done for you. One action, offered at the top
 * for those who are already convinced and again where the story ends.
 *
 * Tone is set by the segment. Privat is light from top to bottom — a kitchen
 * table, not an office. Erhverv opens and closes dark, in the owner's
 * register, with the story on white in between.
 */
export function LandingPage({
  copy,
  segment,
}: {
  copy: LandingCopy;
  segment: "privat" | "erhverv";
}) {
  const business = segment === "erhverv";
  const { hook, story, offer } = copy;

  return (
    <>
      {/* The opening question */}
      <section className={business ? "bg-navy on-dark" : "bg-surface"}>
        <Container width="content" className="pb-10 pt-6 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-20">
          {/* Phone order: question, the moment as a slip, the answer, the
              button. From lg the slip moves to its own column. */}
          <div className="grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
            <h1
              className={cn(
                "max-w-[21ch] text-[1.875rem] font-extrabold leading-[1.06] tracking-[-0.032em] hyphens-manual sm:text-[2.75rem] lg:col-start-1 lg:row-start-1 lg:text-[3.25rem]",
                business ? "text-white" : "text-ink-900",
              )}
            >
              {hook.headline}
            </h1>
            <PolicySlip
              slip={hook.slip}
              tone={business ? "dark" : "light"}
              drawMark
              className="mt-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
            />
            <div className="lg:col-start-1 lg:row-start-2">
              <p
                className={cn(
                  "mt-5 max-w-[36rem] text-body-lg sm:text-[1.25rem] sm:leading-[1.65]",
                  business ? "text-ink-200" : "text-ink-600",
                )}
              >
                {hook.lead}
              </p>
              <FunnelButton
                label={offer.cta.label}
                href={offer.cta.href}
                location="segment_hero"
                className="mt-6 w-full sm:mt-8 sm:w-auto"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* One situation, close up */}
      <section className={business ? "bg-surface" : "bg-canvas"}>
        <Container width="content" className="py-12 sm:py-20">
          <div className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="max-w-[38rem]">
              <h2 className="text-[1.625rem] font-extrabold leading-[1.12] tracking-[-0.025em] sm:text-[2.125rem]">
                {story.heading}
              </h2>
              <div className="mt-4 space-y-4 text-[1.0625rem] leading-[1.7] text-ink-700">
                {story.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="lg:row-span-2 lg:pt-2">
              <PolicySlip slip={story.slip} />
            </div>
            <p className="max-w-[34rem] font-display text-[1.3125rem] font-bold leading-[1.35] tracking-[-0.015em] text-ink-900 sm:text-[1.625rem]">
              {story.insight}
            </p>
          </div>

          <div className="mt-12 max-w-[42rem] sm:mt-16">
            <h3 className="text-body-lg font-bold">{story.questionsHeading}</h3>
            <dl className="mt-3 border-b border-ink-200">
              {story.questions.map((q) => (
                <div key={q.question} className="border-t border-ink-200 py-4">
                  <dt className="text-[1.0625rem] font-semibold text-ink-900">{q.question}</dt>
                  <dd className="mt-1 text-[1.0625rem] leading-[1.6] text-ink-600">{q.why}</dd>
                </div>
              ))}
            </dl>
            {story.reach ? (
              <p className="mt-6 text-[1.0625rem] leading-[1.7] text-ink-700">
                {story.reach}
              </p>
            ) : null}
          </div>
        </Container>
      </section>

      {/* What we offer, and what happens after the tap */}
      {/* Erhverv closes on a lighter navy than the footer, so the offer
          does not run into it. */}
      <section className={business ? "bg-navy-soft on-dark" : "bg-accent-50"}>
        <Container width="content" className="py-12 sm:py-20">
          <div className="max-w-[40rem]">
            <h2
              className={cn(
                "text-[1.625rem] font-extrabold leading-[1.12] tracking-[-0.025em] sm:text-[2.125rem]",
                business ? "text-white" : "text-ink-900",
              )}
            >
              {offer.heading}
            </h2>
            <p
              className={cn(
                "mt-4 text-[1.0625rem] leading-[1.7]",
                business ? "text-ink-200" : "text-ink-700",
              )}
            >
              {offer.body}
            </p>

            <ol className="mt-7 space-y-3">
              {offer.steps.map((step, i) => (
                <li key={step} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-7 place-items-center rounded-full font-display text-small font-extrabold tabular-nums",
                      business ? "bg-white/10 text-highlight" : "bg-accent-600 text-white",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={cn(
                      "pt-0.5 text-[1.0625rem] leading-[1.6]",
                      business ? "text-ink-100" : "text-ink-800",
                    )}
                  >
                    {step}
                  </span>
                </li>
              ))}
            </ol>

            <FunnelButton
              label={offer.cta.label}
              href={offer.cta.href}
              location="segment_offer"
              className="mt-8 w-full sm:w-auto"
            />
            <p className={cn("mt-3 text-small", business ? "text-ink-300" : "text-ink-600")}>
              {offer.footnote}
            </p>

            <div
              className={cn(
                "mt-8 border-t pt-5",
                business ? "border-white/15" : "border-accent-200",
              )}
            >
              <OfferReviewLink
                lead={offer.offerReview.lead}
                label={offer.offerReview.label}
                location="segment_offer"
                tone={business ? "dark" : "light"}
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
