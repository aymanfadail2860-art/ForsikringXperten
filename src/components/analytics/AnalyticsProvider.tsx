"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { applyAttributionConsent, captureAttribution } from "@/lib/attribution/attribution";
import { applyMetaConsent } from "@/lib/analytics/meta";
import { useConsent } from "@/lib/analytics/useConsent";
import { trackEvent } from "@/lib/analytics/track";
import { heroVariantForPath } from "@/lib/analytics/heroVariant";

/**
 * Records a page_view on every client navigation and keeps first-touch
 * attribution up to date (in storage only with marketing consent). Rendered once in the root layout inside <Suspense>,
 * because useSearchParams opts the subtree into client rendering.
 */
export function AnalyticsProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const consent = useConsent();
  const marketing = consent ? consent.marketing : null;
  const analytics = consent ? consent.analytics : null;

  // Without "Statistik" the questionnaire keeps no session number.
  useEffect(() => {
    if (analytics !== false) return;
    try {
      window.sessionStorage.removeItem("fx_funnel_session");
    } catch {
      /* storage unavailable: nothing stored */
    }
  }, [analytics]);

  // Campaign data and Meta follow the marketing choice: stored and sent only
  // after "yes"; cleared and stopped on "no" or when the choice is withdrawn.
  // Also cleans up anything stored before this rule, on the next visit.
  useEffect(() => {
    if (marketing === null) return; // no choice yet: nothing is stored or sent
    applyAttributionConsent(marketing);
    applyMetaConsent(marketing);
  }, [marketing]);

  useEffect(() => {
    const search = searchParams.toString();
    captureAttribution(pathname, search ? `?${search}` : "");
    trackEvent("page_view", {
      page_path: pathname,
      page_query: search || undefined,
      // Front-page variant as a dimension on the event we already send, so
      // the denominator for the test ("landing visits per variant") needs no
      // extra event and cannot be double-counted. Undefined everywhere else.
      hero_variant: heroVariantForPath(pathname),
    });
  }, [pathname, searchParams]);

  return null;
}
