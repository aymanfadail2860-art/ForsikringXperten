import type { Metadata } from "next";
import { LandingPage } from "@/components/marketing/LandingPage";
import { erhvervCopy } from "@/content/pageCopy";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: erhvervCopy.meta.title,
  description: erhvervCopy.meta.description,
  path: "/erhverv",
});

/**
 * The erhverv landing page — reached from the top bar, the front page and
 * directly from ads. The product pages under /erhverv/… are unchanged and
 * linked from the footer.
 */
export default function BusinessPage() {
  return <LandingPage copy={erhvervCopy} segment="erhverv" />;
}
