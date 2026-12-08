import type { Metadata, Viewport } from "next";
import { isNonProductionDeploy } from "@/lib/seo/metadata";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { ConsentBanner } from "@/components/analytics/ConsentBanner";
import { TagScripts } from "@/components/analytics/TagScripts";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { siteConfig } from "@/config/site";

/**
 * One family for everything, as in the Lovable reference: Plus Jakarta Sans
 * (variable, 200–800). Headlines use 700–800 with tight tracking; body 400.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.siteName} — få gennemgået dine forsikringer`,
    template: `%s | ${siteConfig.siteName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.siteName,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.siteName,
  },
  robots: isNonProductionDeploy ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fcfdff",
  colorScheme: "light",
};

/**
 * Root layout holds only what every surface needs: fonts, the consent
 * mechanism and page-view tracking. The public site's header and footer live
 * in the (site) route group, so the CRM does not inherit marketing chrome.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="da" className={jakarta.variable}>
      <body className="min-h-dvh antialiased">
        {children}

        <ConsentBanner />
        <TagScripts />
        <Suspense fallback={null}>
          <AnalyticsProvider />
        </Suspense>
      </body>
    </html>
  );
}
