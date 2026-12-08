import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/**
 * True on Vercel preview and development deployments. Those are never meant
 * for search engines, whatever the page says (Vercel also sends an
 * X-Robots-Tag on previews; this makes the HTML say the same).
 */
export const isNonProductionDeploy = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

/**
 * Metadata helper. Every page gets a unique title, description and canonical —
 * building it here means a new page cannot silently ship without them.
 */
export function buildMetadata({
  title,
  description,
  path,
  noIndex = false,
  type = "website",
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  type?: "website" | "article";
  /** Use the title as written, without the "| Forsikringxperten" template. */
  absoluteTitle?: boolean;
}): Metadata {
  const url = `${siteConfig.url}${path === "/" ? "" : path}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.siteName,
      locale: siteConfig.locale,
      type,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: noIndex || isNonProductionDeploy
      ? { index: false, follow: false }
      : { index: true, follow: true, "max-image-preview": "large" },
  };
}
