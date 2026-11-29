"use client";

import { useState } from "react";
import { Container, Section } from "@/components/ui/Layout";
import { DoorButton } from "./HeroDoors";
import { compareExamples } from "@/content/policyExamples";
import { segmentCta } from "@/config/cta";
import { cn } from "@/lib/utils/cn";

/**
 * Second use of the signature — the first time it does work rather than
 * catch the eye.
 *
 * Two agreements, read the way an advisor reads them: clause by clause, side
 * by side, and only one line is different. On a phone the two used to be
 * stacked as separate cards, so the comparison happened in the reader's
 * memory. Now each clause is one row with A and B next to each other at any
 * width, and the marker sits on the only row where they differ.
 *
 * The Firma/Privat switch is the visitor choosing which example is theirs.
 * The marker is redrawn when it changes (motion that answers an action), and
 * the button below follows the choice, so the section ends in the right door.
 *
 * This section exists in place of a customer case. We have no documented
 * cases, and an invented "Lars sparede 17.000 kr." is exactly what this site
 * does not do.
 */
type Audience = keyof typeof compareExamples;

const audiences: { key: Audience; label: string; cta: { label: string; href: string } }[] = [
  { key: "erhverv", label: "Firma", cta: segmentCta.business },
  { key: "privat", label: "Privat", cta: segmentCta.private },
];

export function CompareSection() {
  const [audience, setAudience] = useState<Audience>("erhverv");
  const example = compareExamples[audience];
  const current = audiences.find((a) => a.key === audience)!;

  return (
    <Section tone="canvas" id="to-aftaler" className="py-12 sm:py-20">
      <Container width="content">
        <div className="max-w-2xl">
          <h2 className="text-[1.75rem] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[2.5rem]">
            Samme slags aftale. Én linje til forskel.
          </h2>
          <p className="mt-3 text-body text-ink-600 sm:text-body-lg">
            Sådan læser en rådgiver to aftaler: punkt for punkt, side om side.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Vis eksempel for"
          className="mt-6 inline-flex rounded-lg bg-ink-100 p-1"
        >
          {audiences.map((a) => {
            const on = a.key === audience;
            return (
              <button
                key={a.key}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setAudience(a.key)}
                className={cn(
                  "min-h-10 rounded-md px-5 text-small font-semibold transition-colors duration-150",
                  on ? "bg-surface text-ink-900 shadow-xs" : "text-ink-500 hover:text-ink-900",
                )}
              >
                {a.label}
              </button>
            );
          })}
        </div>

        <figure className="mt-4 overflow-hidden rounded-lg border border-ink-100 bg-surface">
          <figcaption className="flex items-center justify-between gap-3 border-b border-ink-100 px-4 py-3 text-small font-medium text-ink-600 sm:px-6">
            <span>{example.title}</span>
            <span className="rounded bg-ink-100 px-1.5 py-px text-caption font-semibold text-ink-600">
              Eksempel
            </span>
          </figcaption>

          <div className="grid grid-cols-2 border-b border-ink-100 text-caption font-semibold text-ink-500 sm:grid-cols-[minmax(0,1.2fr)_1fr_1fr]">
            <span className="hidden px-6 py-2 sm:block">Punkt</span>
            <span className="px-4 py-2 sm:px-6">Aftale A</span>
            <span className="border-l border-ink-100 px-4 py-2 sm:px-6">Aftale B</span>
          </div>

          {/* Keyed on the audience so the marker is drawn again on a switch. */}
          <dl key={audience} className="divide-y divide-ink-100">
            {example.rows.map((row) => (
              <div
                key={row.ref}
                className={cn(
                  "grid grid-cols-2 sm:grid-cols-[minmax(0,1.2fr)_1fr_1fr]",
                  !row.differs && "text-ink-500",
                )}
              >
                <dt className="col-span-2 px-4 pt-3 text-caption text-ink-500 sm:col-span-1 sm:px-6 sm:py-3.5 sm:text-small">
                  <span className="mr-2 tabular-nums">{row.ref}</span>
                  {row.label}
                </dt>
                {[row.a, row.b].map((value, i) => (
                  <dd
                    key={i}
                    className={cn(
                      "px-4 pb-3 pt-1 font-policy text-[1rem] leading-snug sm:px-6 sm:py-3.5 sm:text-[1.0625rem]",
                      i === 1 && "border-l border-ink-100",
                    )}
                  >
                    <span className="sr-only">{i === 0 ? "Aftale A: " : "Aftale B: "}</span>
                    {row.differs ? (
                      <span
                        style={{ "--mark-color": "var(--color-marker)" } as React.CSSProperties}
                        className="-mx-1 animate-mark rounded-sm px-1 font-semibold text-ink-900 box-decoration-clone [animation-delay:0ms]"
                      >
                        {value}
                      </span>
                    ) : (
                      value
                    )}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </figure>

        <div className="mt-4 grid gap-5 rounded-lg bg-navy p-5 on-dark sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-7">
          <div>
            <p className="font-display text-body-lg font-bold text-white">Hvad det betyder</p>
            <p className="mt-1.5 max-w-xl text-body text-ink-200">{example.meaning}</p>
          </div>
          <DoorButton
            label={current.cta.label}
            href={current.cta.href}
            location="compare_section"
            className="sm:w-auto"
          />
        </div>

        <p className="mt-4 max-w-2xl text-small text-ink-500">
          Eksemplet er skrevet til at vise metoden. Det er ikke en kundes police, og
          tallene er ikke et tilbud.
        </p>
      </Container>
    </Section>
  );
}
