import type { Metadata } from "next";
import { ErhvervPage } from "@/components/marketing/SegmentPages";
import { erhvervCopy } from "@/content/pageCopy";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: erhvervCopy.meta.title,
  description: erhvervCopy.meta.description,
  path: "/erhverv",
  absoluteTitle: true,
});

/**
 * The erhverv landing page — reached from the top bar, the mobile menu, the
 * front page and directly from ads. Product pages under /erhverv/… are
 * unchanged and linked from the footer.
 */
export default function ErhvervRoute() {
  return <ErhvervPage />;
}
