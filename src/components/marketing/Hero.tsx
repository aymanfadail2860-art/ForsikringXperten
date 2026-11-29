import { Container } from "@/components/ui/Layout";
import { PolicyExcerpt } from "./PolicyExcerpt";
import { DoorButton, OfferReviewLink } from "./HeroDoors";
import {
  businessDoorExcerpt,
  heroExcerpt,
  heroNotes,
  type HeroVariant,
} from "@/content/policyExamples";
import { segmentCta } from "@/config/cta";
import { publicResponseTime } from "@/config/site";

/**
 * Home page hero: two doors.
 *
 * Paid traffic arrives as one of two people — a tradesperson who tapped an ad
 * about a counter-offer, or a household holding its policies up against a
 * new offer. The earlier hero showed one policy and asked both to read their
 * way to a choice. Here the choice *is* the hero: a dark door for the firm and
 * a light one for the family, so the two are told apart before a word is
 * read, and each shows the kind of line an advisor would stop at in that
 * person's own policy.
 *
 * Both marked lines are drawn once on load — the page's one orchestrated
 * motion. Only the private door's note differs between version A ("/") and
 * B ("/forside-b"); the business door is identical in both.
 *
 * Phone budget (390×844): intro, both doors with their buttons and the offer
 * link all fit above the fold, measured in the screenshots in
 * docs/overdragelse.md.
 */
export function Hero({ variant = "a" }: { variant?: HeroVariant }) {
  const nextStepLine = publicResponseTime
    ? `En rådgiver kontakter dig ${publicResponseTime}.`
    : "En rådgiver kontakter dig, før der sker noget som helst.";

  return (
    <section className="bg-surface">
      <Container className="pb-4 pt-4 sm:pb-8 sm:pt-12 lg:pb-10 lg:pt-14">
        <h1 className="max-w-[17ch] text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink-900 hyphens-manual sm:max-w-none sm:text-[2.75rem] lg:text-display">
          Der står noget i din police, du aldrig har læst
        </h1>
        <p className="mt-1.5 text-body text-ink-500 sm:mt-4 sm:text-body-lg">
          Vælg, hvad en rådgiver skal læse for dig.
        </p>
      </Container>

      {/* Full-bleed bands on a phone, two panels side by side from lg. */}
      <Container className="px-0 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 lg:gap-5">
          <div className="flex flex-col bg-navy on-dark px-4 pb-4 pt-4 sm:rounded-t-2xl sm:px-7 sm:pt-7 lg:rounded-2xl lg:pb-7">
            <h2 className="text-[1.3125rem] font-extrabold leading-tight tracking-[-0.025em] text-white sm:text-h2">
              Til mit firma
            </h2>
            <p className="mt-0.5 text-small text-ink-300 sm:text-body">
              Ansvar, arbejdsskade, biler og bygninger
            </p>
            <PolicyExcerpt
              tone="dark"
              drawMark
              className="mt-3 sm:mt-5"
              title={businessDoorExcerpt.title}
              lines={businessDoorExcerpt.lines}
              note={businessDoorExcerpt.note}
            />
            <div className="mt-3.5 sm:mt-5 lg:mt-auto lg:pt-6">
              <DoorButton label={segmentCta.business.label} href={segmentCta.business.href} />
            </div>
          </div>

          <div className="flex flex-col bg-surface-muted px-4 pb-4 pt-4 sm:rounded-b-2xl sm:px-7 sm:pt-7 lg:rounded-2xl lg:pb-7 [&_.animate-mark]:[animation-delay:750ms]">
            <h2 className="text-[1.3125rem] font-extrabold leading-tight tracking-[-0.025em] text-ink-900 sm:text-h2">
              Til mig og familien
            </h2>
            <p className="mt-0.5 text-small text-ink-500 sm:text-body">
              Bil, bolig, indbo, ulykke og rejse
            </p>
            <PolicyExcerpt
              drawMark
              className="mt-3 sm:mt-5"
              title={heroExcerpt.title}
              lines={heroExcerpt.lines}
              note={heroNotes[variant]}
            />
            <div className="mt-3.5 sm:mt-5 lg:mt-auto lg:pt-6">
              <DoorButton label={segmentCta.private.label} href={segmentCta.private.href} />
            </div>
          </div>
        </div>
      </Container>

      <Container className="pb-7 pt-1.5 sm:pb-12 sm:pt-5">
        <div className="flex flex-col gap-x-10 gap-y-1 lg:flex-row lg:items-center">
          <OfferReviewLink />
          <p className="max-w-xl text-small text-ink-500">
            {nextStepLine} Uforpligtende, og vi spørger ikke om CPR-nummer, helbred
            eller betalingsoplysninger.
          </p>
        </div>
      </Container>
    </section>
  );
}
