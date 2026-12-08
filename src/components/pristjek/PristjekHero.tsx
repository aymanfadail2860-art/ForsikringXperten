import type { ReactNode } from "react";
import { Pristjek, type PristjekContext } from "./Pristjek";
import { CircleCheck } from "@/components/marketing/original/Icons";

/**
 * The top of /, /privat and /erhverv: the hook, and the pristjek's first real
 * step on the first screen.
 *
 *   phone:   eyebrow · H1 → calculator → story → "sådan foregår det"
 *   desktop: [eyebrow · H1 · story · sådan foregår det] [calculator]
 *
 * On a phone the story comes after the calculator, so the first step stays
 * above the cookie banner on a 375 × 635 screen.
 */
export function PristjekHero({
  eyebrow,
  headline,
  story,
  steps,
  reassurance,
  context,
  preset,
  secondary,
}: {
  eyebrow?: string;
  headline: string;
  story: ReactNode;
  steps: { title: string; text: string }[];
  reassurance: string[];
  context: PristjekContext;
  preset?: string;
  /** A quieter alternative under the story, e.g. a link to the callback form. */
  secondary?: ReactNode;
}) {
  // overflow-anchor: none — the pristjek changes height between steps, and
  // the browser's scroll anchoring would otherwise push the page down by that
  // much, hiding the new step's number under the header.
  return (
    <section className="bg-hero-glow relative [overflow-anchor:none]">
      <div className="mx-auto grid w-full max-w-[76rem] gap-x-14 gap-y-5 px-4 pb-14 pt-5 sm:px-6 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:pb-16 lg:pt-16">
        <div className="lg:col-start-1 lg:row-start-1">
          {eyebrow ? <p className="text-caption font-bold uppercase tracking-[0.08em] text-accent-700">{eyebrow}</p> : null}
          <h1 className="mt-2 text-[1.875rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-navy sm:text-[2.75rem] lg:text-[3.25rem] lg:leading-[1.05]">
            {headline}
          </h1>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Pristjek context={context} preset={preset} />
        </div>

        <div className="lg:col-start-1 lg:row-start-2">
          <div className="max-w-xl text-[1.0625rem] leading-[1.7] text-ink-600 sm:text-[1.125rem]">{story}</div>
          <ol className="mt-7 grid gap-4 sm:grid-cols-3 lg:max-w-2xl">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-3 sm:block">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-navy text-caption font-bold text-white">
                  {i + 1}
                </span>
                <span className="sm:mt-3 sm:block">
                  <span className="block text-small font-bold text-navy">{s.title}</span>
                  <span className="block text-small text-ink-600">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-small text-ink-600">
            {reassurance.map((r) => (
              <li key={r} className="inline-flex items-center gap-1.5">
                <CircleCheck className="size-4 text-accent-700" /> {r}
              </li>
            ))}
          </ul>
          {secondary ? <div className="mt-6">{secondary}</div> : null}
        </div>
      </div>
    </section>
  );
}
