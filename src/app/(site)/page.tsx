import type { Metadata } from "next";
import { FrontPage } from "@/components/marketing/FrontPage";
import { buildMetadata } from "@/lib/seo/metadata";
import { forsideCopy } from "@/content/sider";

export const metadata: Metadata = buildMetadata({
  title: forsideCopy.meta.title,
  description: forsideCopy.meta.description,
  path: "/",
  absoluteTitle: true,
});

/** Variant A — the live front page. See /forside-b for the note under test. */
export default function HomePage() {
  return <FrontPage variant="a" />;
}
