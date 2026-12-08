import Link from "next/link";
import { LeadForm } from "@/components/marketing/original/LeadForm";
import { ArrowRight, CircleCheck } from "@/components/marketing/original/Icons";
import { PristjekCta } from "./PristjekCta";

/**
 * The sections between the pristjek at the top and the closing band on /,
 * /privat and /erhverv. Plain lists and rules rather than a grid of identical
 * cards: each block carries one idea and ends, where it makes sense, with the
 * button that picks the pristjek up again.
 */

const wrap = "mx-auto w-full max-w-content px-4 sm:px-6";
const h2 = "text-[1.875rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[2.25rem]";

export function SectionTitle({ id, title, lead }: { id: string; title: string; lead?: string }) {
  return (
    <>
      <h2 id={id} className={h2}>
        {title}
      </h2>
      {lead ? <p className="mt-3 max-w-2xl text-body text-ink-600">{lead}</p> : null}
    </>
  );
}

/** A short list of concrete checks, followed by the resume button. */
export function CheckList({
  id,
  heading,
  lead,
  items,
  location,
  tone = "plain",
}: {
  id: string;
  heading: string;
  lead?: string;
  items: { title?: string; text: string }[];
  location: string;
  tone?: "plain" | "muted";
}) {
  return (
    <section aria-labelledby={id} className={tone === "muted" ? "bg-surface-muted/50 py-16 sm:py-20" : "py-16 sm:py-20"}>
      <div className={wrap}>
        <SectionTitle id={id} title={heading} lead={lead} />
        <ul className="mt-8 grid gap-x-10 border-t border-ink-100 md:grid-cols-2">
          {items.map((i) => (
            <li key={i.text} className="flex gap-3 border-b border-ink-100 py-4">
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-accent-700" />
              <span className="text-body text-ink-700">
                {i.title ? <strong className="block font-bold text-navy">{i.title}</strong> : null}
                {i.text}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <PristjekCta location={location} className="w-full sm:w-auto" />
        </div>
      </div>
    </section>
  );
}

/** Links on to the product or industry pages — quiet, so they never compete with the pristjek. */
export function LinkList({
  id,
  heading,
  lead,
  items,
}: {
  id: string;
  heading: string;
  lead?: string;
  items: { href: string; name: string; text: string }[];
}) {
  return (
    <section aria-labelledby={id} className="py-16 sm:py-20">
      <div className={wrap}>
        <SectionTitle id={id} title={heading} lead={lead} />
        <ul className="mt-8 grid gap-x-10 border-t border-ink-100 md:grid-cols-2">
          {items.map((i) => (
            <li key={i.href} className="border-b border-ink-100">
              <Link href={i.href} className="group flex items-start justify-between gap-4 py-4">
                <span>
                  <span className="block text-body font-bold text-navy group-hover:underline group-hover:underline-offset-4">{i.name}</span>
                  <span className="mt-0.5 block text-small text-ink-600">{i.text}</span>
                </span>
                <ArrowRight className="mt-1 size-4 shrink-0 text-accent-700 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** How the work is done, as a real sequence. Sits where visitors ask "what happens if I call?". */
export function Method({ id, heading, steps, location }: { id: string; heading: string; steps: string[]; location: string }) {
  return (
    <section aria-labelledby={id} className="bg-navy py-16 text-white sm:py-20">
      <div className={wrap}>
        <h2 id={id} className="text-[1.875rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-white sm:text-[2.25rem]">
          {heading}
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s} className="border-t-2 border-accent-600 pt-4">
              <span className="text-caption font-bold text-accent-500">Trin {i + 1}</span>
              <p className="mt-1 text-body text-white/90">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <PristjekCta location={location} variant="onDark" yieldSticky className="w-full sm:w-auto" />
        </div>
      </div>
    </section>
  );
}

/** Two doors for the front page: the segment pages. */
export function SegmentDoors({
  heading,
  privat,
  erhverv,
}: {
  heading: string;
  privat: { title: string; text: string; link: string };
  erhverv: { title: string; text: string; link: string };
}) {
  return (
    <section aria-labelledby="segmenter-h" className="bg-surface-muted/50 py-16 sm:py-20">
      <div className={wrap}>
        <h2 id="segmenter-h" className={h2}>
          {heading}
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 md:grid-cols-2">
          {(
            [
              ["/privat", privat],
              ["/erhverv", erhverv],
            ] as const
          ).map(([href, d]) => (
            <Link key={href} href={href} className="group bg-surface p-6 transition-colors hover:bg-canvas sm:p-8">
              <h3 className="text-[1.375rem] font-extrabold text-navy">{d.title}</h3>
              <p className="mt-2 text-body text-ink-600">{d.text}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-small font-bold text-navy underline-offset-4 group-hover:underline">
                {d.link} <ArrowRight className="size-4 text-accent-700" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The plain call-me-back form, for visitors who would rather not type amounts. Anchor: #ring-op. */
export function Callback({
  heading,
  lead,
  idPrefix,
  formSource,
  leadType,
}: {
  heading: string;
  lead: string;
  idPrefix: string;
  formSource: "ring_op_forside" | "ring_op_privat" | "ring_op_erhverv";
  leadType?: "privat" | "erhverv";
}) {
  return (
    <section aria-labelledby="ring-op-h" className="bg-surface-muted/50 py-16 sm:py-20">
      <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start`}>
        <div>
          <h2 id="ring-op-h" className={h2}>
            {heading}
          </h2>
          <p className="mt-3 max-w-md text-body text-ink-600">{lead}</p>
        </div>
        <div id="ring-op" className="scroll-mt-24">
          <LeadForm
            compact
            heading="Bliv ringet op"
            idPrefix={idPrefix}
            formSource={formSource}
            leadType={leadType}
            askSegment={!leadType}
            business={leadType === "erhverv"}
          />
        </div>
      </div>
    </section>
  );
}

/** The closing band: one more chance to pick the pristjek up, and the callback as the quiet alternative. */
export function PristjekBand({ title, text, callbackLabel = "Bliv hellere ringet op" }: { title: string; text: string; callbackLabel?: string }) {
  return (
    <section className="py-14 sm:py-16">
      <div className={wrap}>
        <div className="rounded-[1.75rem] bg-navy px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-white sm:text-[2.25rem]">{title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-body text-white/80">{text}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <PristjekCta location="footer_cta" variant="onDark" yieldSticky className="w-full sm:w-auto" />
            <a href="#ring-op" className="text-small font-semibold text-white underline underline-offset-4 hover:text-accent-500">
              {callbackLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
