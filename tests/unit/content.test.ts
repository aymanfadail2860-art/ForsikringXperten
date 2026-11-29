import { describe, expect, it } from "vitest";
import { allProducts } from "@/content/products";
import { industries } from "@/content/industries";
import { guides } from "@/content/guides";
import { cases } from "@/content/cases";
import { landingPages } from "@/content/landingPages";
import {
  heroExcerpt,
  heroNotes,
  businessDoorExcerpt,
  compareExamples,
} from "@/content/policyExamples";
import { siteConfig } from "@/config/site";
import { primaryCta } from "@/config/cta";

/**
 * Content integrity.
 *
 * These guard the two things that silently rot as content grows: broken
 * internal links, and compliance claims sneaking into copy.
 */

const productKeys = new Set(allProducts.map((p) => `${p.segment}/${p.slug}`));
const industrySlugs = new Set(industries.map((i) => i.slug));
const guideSlugs = new Set(guides.map((g) => g.slug));

describe("internal links resolve", () => {
  it("every product's related products exist in the same segment", () => {
    for (const product of allProducts) {
      for (const related of product.related) {
        expect(
          productKeys.has(`${product.segment}/${related}`),
          `${product.slug} links to missing product ${related}`,
        ).toBe(true);
      }
    }
  });

  it("every industry references real products", () => {
    for (const industry of industries) {
      for (const slug of industry.relevantProducts) {
        expect(
          productKeys.has(`erhverv/${slug}`),
          `${industry.slug} links to missing product ${slug}`,
        ).toBe(true);
      }
    }
  });

  it("every guide references real products, industries and guides", () => {
    for (const guide of guides) {
      for (const rp of guide.relatedProducts) {
        expect(
          productKeys.has(`${rp.segment}/${rp.slug}`),
          `${guide.slug} links to missing product ${rp.segment}/${rp.slug}`,
        ).toBe(true);
      }
      for (const slug of guide.relatedIndustries ?? []) {
        expect(industrySlugs.has(slug), `${guide.slug} links to missing industry ${slug}`).toBe(
          true,
        );
      }
      for (const slug of guide.relatedGuides ?? []) {
        expect(guideSlugs.has(slug), `${guide.slug} links to missing guide ${slug}`).toBe(true);
      }
    }
  });

  it("every landing page references real content", () => {
    for (const page of landingPages) {
      if (page.relatedIndustry) {
        expect(industrySlugs.has(page.relatedIndustry)).toBe(true);
      }
      for (const rp of page.relatedProducts ?? []) {
        expect(productKeys.has(`${rp.segment}/${rp.slug}`)).toBe(true);
      }
    }
  });
});

describe("slugs and metadata", () => {
  it("product slugs are unique per segment and URL-safe", () => {
    expect(new Set(productKeys).size).toBe(allProducts.length);
    for (const product of allProducts) {
      expect(product.slug).toMatch(/^[a-z0-9-]+$/);
      expect(product.metaDescription.length).toBeGreaterThan(50);
      expect(product.metaDescription.length).toBeLessThanOrEqual(200);
    }
  });

  it("industry and guide slugs are unique and URL-safe", () => {
    expect(industrySlugs.size).toBe(industries.length);
    expect(guideSlugs.size).toBe(guides.length);
    for (const slug of [...industrySlugs, ...guideSlugs]) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("every guide has substance, not a stub", () => {
    for (const guide of guides) {
      expect(guide.sections.length).toBeGreaterThanOrEqual(3);
      for (const section of guide.sections) {
        expect(section.paragraphs.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("compliance guardrails", () => {
  /** Claims that need documentation before they may appear anywhere. */
  const forbiddenClaims = [
    "uvildig",
    "billigste",
    "danmarks bedste",
    "garanteret besparelse",
    "vi sammenligner alle",
    "alle forsikringsselskaber",
    "spar op til",
  ];

  const corpus = [
    ...allProducts.flatMap((p) => [
      p.summary,
      p.metaDescription,
      ...p.covers,
      ...p.reviewTriggers,
      ...p.checkYourself,
    ]),
    ...industries.flatMap((i) => [
      i.summary,
      i.metaDescription,
      ...i.risks.flatMap((r) => [r.title, r.body]),
      ...i.changeTriggers,
    ]),
    ...guides.flatMap((g) => [
      g.summary,
      g.metaDescription,
      g.intro,
      ...g.sections.flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])]),
    ]),
    ...landingPages.flatMap((l) => [
      l.headline,
      l.subheadline,
      l.metaDescription,
      ...l.points.flatMap((p) => [p.title, p.body]),
    ]),
    // The signature device renders policy text, so it is held to the same rule.
    // Both hero versions' notes are live copy, so both are checked.
    ...Object.values(heroNotes).flatMap((n) => [n.heading, n.body]),
    ...heroExcerpt.lines.map((l) => l.text),
    ...businessDoorExcerpt.lines.map((l) => l.text),
    businessDoorExcerpt.note.heading,
    businessDoorExcerpt.note.body,
    ...Object.values(compareExamples).flatMap((e) => [
      e.meaning,
      ...e.rows.flatMap((r) => [r.label, r.a, r.b]),
    ]),
  ].map((text) => text.toLowerCase());

  it("no undocumented market-coverage or savings claims in content", () => {
    for (const text of corpus) {
      for (const claim of forbiddenClaims) {
        expect(text.includes(claim), `Forbidden claim "${claim}" in: ${text}`).toBe(false);
      }
    }
  });

  it("every policy example is marked as an example, never as a real policy", () => {
    // The excerpts carry amounts and clause numbers. The components render a
    // visible "Eksempel" badge; this guards the data side — no example may
    // name a customer, a company or an insurer.
    const named = /\b(lars|mette|anders|jensen|tryg|topdanmark|alka|codan|gjensidige|if\b)/i;
    const allText = [
      heroExcerpt.title,
      ...Object.values(heroNotes).flatMap((n) => [n.heading, n.body]),
      ...heroExcerpt.lines.map((l) => l.text),
      businessDoorExcerpt.title,
      businessDoorExcerpt.note.heading,
      businessDoorExcerpt.note.body,
      ...businessDoorExcerpt.lines.map((l) => l.text),
      ...Object.values(compareExamples).flatMap((e) => [
        e.title,
        e.meaning,
        ...e.rows.flatMap((r) => [r.label, r.a, r.b]),
      ]),
    ];
    for (const text of allText) {
      expect(named.test(text), `Example names a real party: ${text}`).toBe(false);
    }
    // Each comparison must differ in exactly the marked row and agree
    // everywhere else, or the section demonstrates nothing — or too much.
    for (const example of Object.values(compareExamples)) {
      const differing = example.rows.filter((r) => r.differs);
      expect(differing).toHaveLength(1);
      expect(differing[0]!.a).not.toEqual(differing[0]!.b);
      for (const row of example.rows.filter((r) => !r.differs)) {
        expect(row.a).toEqual(row.b);
      }
    }
    // The business door has exactly one marked line, like the private one.
    expect(businessDoorExcerpt.lines.filter((l) => l.marked)).toHaveLength(1);
  });

  it("the two hero versions differ only in the advisor's note", () => {
    const [a, b] = [heroNotes.a, heroNotes.b];
    expect(a.heading).not.toEqual(b.heading);
    expect(a.body).not.toEqual(b.body);
    // The marked line is the shared motif — it must not drift between them.
    const marked = heroExcerpt.lines.filter((l) => l.marked);
    expect(marked).toHaveLength(1);
    expect(marked[0]!.text).toContain("8.000 kr.");
    // Version B names a damage amount; the deductible must be the smaller of
    // the two, or the example says the opposite of what it means to say.
    expect(b.heading).toContain("20.000 kr.");
    expect(b.body).toContain("8.000 kr.");
  });

  it("no fabricated social proof is published", () => {
    expect(cases.filter((c) => c.published)).toHaveLength(0);
    expect(siteConfig.socialProof.reviewScore.verified).toBe(false);
    expect(siteConfig.socialProof.customerCount.verified).toBe(false);
  });

  it("the word 'gratis' only appears in the CTA when it is documented", () => {
    if (!siteConfig.businessModel.reviewIsFree.verified) {
      expect(primaryCta.label.toLowerCase()).not.toContain("gratis");
    }
  });

  it("no unverified business fact is exposed as if it were confirmed", () => {
    // These must stay false until real values are filled in — a verified
    // placeholder would put a fake CVR or phone number on a live site.
    expect(siteConfig.company.cvr.verified).toBe(false);
    expect(siteConfig.contact.phone.verified).toBe(false);
  });
});
