import type { Metadata } from "next";
import { LandingPage } from "@/components/marketing/LandingPage";
import { privatCopy } from "@/content/pageCopy";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: privatCopy.meta.title,
  description: privatCopy.meta.description,
  path: "/privat",
});

/**
 * The privat landing page — reached from the top bar, the front page and
 * directly from ads. The product pages under /privat/… are unchanged and
 * linked from the footer.
 */
export default function PrivatePage() {
  return <LandingPage copy={privatCopy} segment="privat" />;
}
