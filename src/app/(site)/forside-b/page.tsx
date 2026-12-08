import type { Metadata } from "next";
import { FrontPage } from "@/components/marketing/FrontPage";
import { buildMetadata } from "@/lib/seo/metadata";
import { forsideCopy } from "@/content/sider";

export const metadata: Metadata = buildMetadata({
  title: forsideCopy.meta.title,
  description: forsideCopy.meta.description,
  path: "/forside-b",
  absoluteTitle: true,
  // Never indexed: it is the same page as "/" with one sentence changed, and
  // two near-identical pages in the index compete with each other.
  noIndex: true,
});

/**
 * Variant B.
 *
 * A separate route rather than a query parameter, for two reasons: "/" stays
 * statically rendered (a searchParams read would make the real front page
 * dynamic for the sake of a test), and the variant lands in `landing_page`,
 * which the attribution layer already captures and stores with the lead. No
 * new event, no new column, nothing to double-count.
 *
 * A real traffic split would be a rewrite from "/" to this route, decided
 * later. This release only prepares it.
 */
export default function HomePageVariantB() {
  return <FrontPage variant="b" />;
}
