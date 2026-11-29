import { Container } from "@/components/ui/Layout";
import { PolicySlip } from "./PolicySlip";
import { SegmentEntry } from "./FunnelLinks";
import { frontCopy, frontHooks, type FrontVariant } from "@/content/pageCopy";

/**
 * The front page: one short story and two ways on.
 *
 * A question the reader already has (the headline), the same question shown
 * as two lines of a policy (the slip), three sentences on what we do about
 * it, and the choice between Privat and Erhverv. Then the footer. Everything
 * the earlier front page explained in sections now lives on the landing page
 * of the segment it belongs to.
 *
 * "/" and "/forside-b" differ only in the headline — see `frontHooks`.
 */
export function FrontPage({ variant = "a" }: { variant?: FrontVariant }) {
  return (
    <section className="bg-surface">
      <Container width="content" className="pb-12 pt-5 sm:pb-20 sm:pt-14 lg:pt-20">
        {/* Phone order: question, slip, story. From lg the slip takes its
            own column beside the question and the story. */}
        <div className="grid gap-x-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
          <h1 className="max-w-[20ch] text-[1.8125rem] font-extrabold leading-[1.06] tracking-[-0.032em] text-ink-900 hyphens-manual sm:text-[2.75rem] lg:col-start-1 lg:row-start-1 lg:text-[3.25rem]">
            {frontHooks[variant]}
          </h1>
          <PolicySlip
            slip={frontCopy.slip}
            drawMark
            className="mt-4 sm:mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
          />
          <div className="mt-4 max-w-[38rem] space-y-2.5 text-body text-ink-700 sm:mt-8 sm:space-y-3 sm:text-body-lg lg:col-start-1 lg:row-start-2">
            {frontCopy.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        <h2 className="mt-6 text-body-lg font-bold text-ink-900 sm:mt-12">
          {frontCopy.choiceHeading}
        </h2>
        <div className="mt-2.5 grid gap-2.5 sm:mt-3 sm:grid-cols-2 sm:gap-4">
          {frontCopy.entries.map((entry) => (
            <SegmentEntry
              key={entry.key}
              label={entry.label}
              detail={entry.detail}
              href={entry.href}
              tone={entry.key === "erhverv" ? "dark" : "light"}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
