import { PristjekHero } from "@/components/pristjek/PristjekHero";
import { ExampleCompare } from "@/components/pristjek/ExampleCompare";
import { Faq } from "@/components/pristjek/Faq";
import { PristjekCta } from "@/components/pristjek/PristjekCta";
import { Callback, Method, PristjekBand, SegmentDoors } from "@/components/pristjek/Sections";
import { faqPrivat, forsideCopy, privatSideCopy } from "@/content/sider";
import type { FrontVariant } from "@/content/pageCopy";

/**
 * The front page, rebuilt 2026-12-08 around the pristjek (owner's brief: the
 * calculator is at the top and follows the visitor down the page).
 *
 *   hook + pristjek (first step: privat or erhverv)
 *   example: price and selvrisiko belong together → resume
 *   how the call works → resume
 *   privat / erhverv doors
 *   questions → resume
 *   call me back (#ring-op) · closing band
 *
 * "/" and "/forside-b" differ only in the headline.
 */
export function FrontPage({ variant = "a" }: { variant?: FrontVariant }) {
  const c = forsideCopy;
  const ex = privatSideCopy.example;
  return (
    <>
      <PristjekHero
        headline={c.headline[variant]}
        story={<p>{c.story}</p>}
        steps={c.steps}
        reassurance={c.reassurance}
        context="forside"
        secondary={
          <a href="#ring-op" className="text-small font-semibold text-navy underline underline-offset-4 hover:text-accent-700">
            {c.callbackLink}
          </a>
        }
      />

      <ExampleCompare {...ex} />

      <Method
        id="metode-h"
        heading="Sådan foregår en gennemgang"
        steps={[
          "Du ser din årspris i pristjekket – eller springer beløbet over.",
          "En rådgiver ringer dig op om din henvendelse.",
          "I gennemgår pris, selvrisiko og dækning sammen, og rådgiveren undersøger, om du kan få det, du har brug for, til en lavere pris.",
          "Du bestemmer selv, om du vil ændre noget. Der er ingen binding.",
        ]}
        location="process"
      />

      <SegmentDoors heading={c.segments.heading} privat={c.segments.privat} erhverv={c.segments.erhverv} />

      <Faq heading={privatSideCopy.faqHeading} items={faqPrivat} />
      <div className="mx-auto -mt-6 w-full max-w-content px-4 pb-16 sm:px-6">
        <PristjekCta location="faq" className="w-full sm:w-auto" />
      </div>

      <Callback heading={c.callback.heading} lead={c.callback.lead} idPrefix="front" formSource="ring_op_forside" />

      <PristjekBand title={c.band.title} text={c.band.text} />
    </>
  );
}
