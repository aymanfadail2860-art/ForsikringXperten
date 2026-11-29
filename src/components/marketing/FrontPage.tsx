import { Hero } from "./Hero";
import { CompareSection } from "./CompareSection";
import { SegmentSplit } from "./SegmentSplit";
import { ProcessSection } from "./ProcessSection";
import { CategoryGrid } from "./CategoryGrid";
import { CasesTeaser } from "./CasesTeaser";
import { FaqSection } from "./FaqSection";
import { CtaBand } from "./CtaBand";
import { homepageFaq } from "@/content/faq";
import type { HeroVariant } from "@/content/policyExamples";

/**
 * The front page, shared by both hero variants.
 *
 * Only the advisor's note in the hero differs between A and B. Everything
 * else — headline, excerpt, buttons, every section below — is literally the
 * same component tree, so a difference in behaviour between the two URLs can
 * only come from the note.
 *
 * Order, chosen for a phone arriving from an ad:
 *
 *   1  Hero            two doors   firm / family, each with its marked line
 *   2  CompareSection  grey        the first scroll: two agreements, one line
 *                                  apart, switchable between firm and family
 *   3  ProcessSection  white       what happens after the tap — a person calls
 *   4  SegmentSplit    navy        "is this me?" for those still deciding
 *   5  CategoryGrid    grey        the areas, as navigation
 *   6  Cases           —           renders nothing until a real case exists
 *   7  Faq             white       objections
 *   8  CtaBand         navy        ask
 *
 * The trust strip that sat under the old hero is folded into the hero's
 * closing line: three facts a phone user read in two seconds were pushing
 * the comparison a whole screen further away.
 */
export function FrontPage({ variant = "a" }: { variant?: HeroVariant }) {
  return (
    <>
      <Hero variant={variant} />
      <CompareSection />
      <ProcessSection />
      <SegmentSplit />
      <CategoryGrid />
      <CasesTeaser />
      <FaqSection items={homepageFaq} context="homepage" />
      <CtaBand />
    </>
  );
}
