import type { Metadata } from "next";
import { PrivatPage } from "@/components/marketing/SegmentPages";
import { privatCopy } from "@/content/pageCopy";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: privatCopy.meta.title,
  description: privatCopy.meta.description,
  path: "/privat",
  absoluteTitle: true,
});

/**
 * The privat landing page — reached from the top bar, the mobile menu, the
 * front page and directly from ads. Product pages under /privat/… are
 * unchanged and linked from the footer.
 */
export default function PrivatRoute() {
  return <PrivatPage />;
}
