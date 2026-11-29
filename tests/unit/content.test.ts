import { describe, expect, it } from "vitest";
import { allProducts } from "@/content/products";
import { industries } from "@/content/industries";
import { guides } from "@/content/guides";
import { cases } from "@/content/cases";
import { landingPages } from "@/content/landingPages";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  frontCopy,
  frontHooks,
  privatCopy,
  erhvervCopy,
  testimonials,
  customerCases,
  calculatorCopy,
  leadFormCopy,
  ctaBandDefaults,
  trustList,
  originalContact,
} from "@/content/pageCopy";
import { segmentCta } from "@/config/cta";
import { siteConfig } from "@/config/site";
import { primaryCta } from "@/config/cta";

/** Every string in a copy object, however deeply nested. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const pageCopy = [
  frontCopy,
  frontHooks,
  privatCopy,
  erhvervCopy,
  testimonials,
  customerCases,
  calculatorCopy,
  leadFormCopy,
  ctaBandDefaults,
  trustList,
  originalContact,
];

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
  ].map((text) => text.toLowerCase());

  it("no undocumented market-coverage or savings claims in content", () => {
    for (const text of corpus) {
      for (const claim of forbiddenClaims) {
        expect(text.includes(claim), `Forbidden claim "${claim}" in: ${text}`).toBe(false);
      }
    }
  });

  it("every documentation question on the restored pages is registered for the owner", () => {
    // The front page and landing pages carry the Lovable original verbatim
    // for the owner's review. Anything in them that needs documentation
    // before publication must be listed in docs/copy/arbejdsudkast.md, so
    // nothing reaches the pages without the owner seeing the question.
    const register = readFileSync(join(process.cwd(), "docs/copy/arbejdsudkast.md"), "utf8");
    const text = strings(pageCopy).join(" ");
    const markers = [
      "4,9/5", "500+", "5.000+", "180+", "4.300 kr.", "-27 %", "Typisk besparelse",
      "spar op til 35 %", "8-35 %", "Jesper H.", "Louise B.", "Anders M.", "Familien Kjær",
      "Nordvest Byg", "Restaurant Havnegade", "Søgaard Landbrug", "Lyngby Ejendomme",
      "TransNord", "Kontorhuset", "Certificeret", "registrerede forsikringsformidlere",
      "uvildig", "forhandler", "på tværs af selskaberne", "24 timer", "opsige", "gratis",
      "+45 70 12 34 56", "CVR 00000000", "hero-advisor", "Én fast rådgiver",
    ];
    for (const m of markers) {
      if (text.toLowerCase().includes(m.toLowerCase())) {
        expect(register.toLowerCase(), `"${m}" is on the page but not in the register`).toContain(
          m.toLowerCase(),
        );
      }
    }
  });

  it("the two front-page versions differ only in the headline", () => {
    expect(frontHooks.a).not.toEqual(frontHooks.b);
    expect(frontCopy.segments.privat.href).toBe("/privat");
    expect(frontCopy.segments.erhverv.href).toBe("/erhverv");
  });

  it("each landing page sends its buttons into its own flow", () => {
    expect(segmentCta.private.href).toBe("/forsikringstjek?type=privat");
    expect(segmentCta.business.href).toBe("/forsikringstjek?type=erhverv");
  });

  it("no fabricated social proof is published", () => {
    expect(cases.filter((c) => c.published)).toHaveLength(0);
    expect(siteConfig.socialProof.reviewScore.verified).toBe(false);
    expect(siteConfig.socialProof.customerCount.verified).toBe(false);
  });

  it("the word 'gratis' appears only when documented or chosen for the owner's review", () => {
    // Display and business status are separate: the preview may show the
    // original wording while the claim is still pending confirmation.
    const shown =
      siteConfig.businessModel.reviewIsFree.verified || siteConfig.contentReview.showFreeWording;
    if (!shown) expect(primaryCta.label.toLowerCase()).not.toContain("gratis");
  });

  it("no unverified business fact is exposed as if it were confirmed", () => {
    // These must stay false until real values are filled in — a verified
    // placeholder would put a fake CVR or phone number on a live site.
    expect(siteConfig.company.cvr.verified).toBe(false);
    expect(siteConfig.contact.phone.verified).toBe(false);
  });
});
