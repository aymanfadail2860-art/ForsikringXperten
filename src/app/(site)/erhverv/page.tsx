import type { Metadata } from "next";
import { ErhvervPage } from "@/components/marketing/SegmentPages";
import { erhvervSideCopy } from "@/content/sider";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: erhvervSideCopy.meta.title,
  description: erhvervSideCopy.meta.description,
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
