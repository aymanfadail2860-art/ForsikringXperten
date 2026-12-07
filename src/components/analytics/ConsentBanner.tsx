"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { activeTrackingPartners, type TrackingPartner } from "@/lib/analytics/partners";
import { writeConsent } from "@/lib/analytics/consent";
import { useConsentPromptOpen } from "@/lib/analytics/useConsent";
import { trackEvent } from "@/lib/analytics/track";

/**
 * Cookie consent.
 *
 * Accept and reject are given equal visual weight — nudging the reject button
 * into invisibility is a dark pattern, and it also produces consent that does
 * not hold up. The choice can be reopened from the footer at any time.
 *
 * Short text (approved 2026-11-30) so a visitor arriving from an ad sees the
 * page's headline and the whole main button above the banner on a phone.
 * The text names only the purposes the site actually has switched on, and
 * "Formål og partnere" opens the same panel as "Tilpas", where each category
 * lists its purpose and the partners that are actually active. The three
 * choices are unchanged; "Accepter alle" and "Kun nødvendige" share one row at
 * equal width.
 *
 * In the panel the optional categories start unticked: pre-ticked boxes are
 * not consent, so "Gem mit valg" without touching them means "only necessary".
 */

type Partner = Pick<TrackingPartner, "name" | "company">;

/** Third-party partners actually switched on (our own processing is not one). */
function activePartners() {
  const { statistics, marketing } = activeTrackingPartners();
  const external = (list: TrackingPartner[]) => list.filter((p) => !p.ownProcessing);
  return {
    statistics: external(statistics),
    marketing: external(marketing),
    // Our own step statistics count as a statistics purpose even when no
    // statistics partner is switched on.
    statisticsPurpose: statistics.length > 0,
    // Campaign tracking of our own counts as a marketing purpose even when no
    // ad partner is switched on.
    marketingPurpose: marketing.length > 0,
  };
}

/** "statistik og annoncer", "annoncer" … — only what is actually in use. */
function purposeText(p: ReturnType<typeof activePartners>) {
  const parts = [p.statisticsPurpose ? "statistik" : null, p.marketingPurpose ? "annoncer" : null].filter(
    Boolean,
  );
  return parts.length ? parts.join(" og ") : "statistik og annoncer";
}

function PartnerLine({ partners, empty = "Ingen værktøjer er slået til lige nu." }: { partners: Partner[]; empty?: string }) {
  return (
    <span className="mt-0.5 block text-caption text-ink-500">
      {partners.length
        ? `Partnere: ${partners.map((p) => `${p.name} (${p.company})`).join(", ")}.`
        : empty}
    </span>
  );
}

/** 40px tall on phones (well above the 24px minimum target), unchanged from sm up. */
const compactButton =
  "h-10 px-2 text-small whitespace-nowrap sm:h-auto sm:min-w-44 sm:px-5 sm:text-body";

export function ConsentBanner() {
  // False during SSR and the first client render, so the banner never flashes
  // in front of someone who already made a choice.
  const open = useConsentPromptOpen();
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  if (!open) return null;

  const partners = activePartners();

  const decide = (next: { analytics: boolean; marketing: boolean }) => {
    writeConsent(next);
    trackEvent("consent_updated", {
      analytics: next.analytics,
      marketing: next.marketing,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      // The outer frame is only spacing around the card: it must not catch
      // taps meant for the page behind it (it covered the bottom edge of the
      // front page's "Book gratis gennemgang" on a 375 × 635 phone).
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
    >
      <div className="pointer-events-auto mx-auto max-h-[85dvh] max-w-content overflow-y-auto rounded-xl border border-ink-200 bg-surface px-3.5 py-3 shadow-lg sm:max-h-none sm:p-6">
        {/* On phones the heading runs into the text (a run-in head), saving a line. */}
        <div className="text-[0.8125rem] leading-[1.1rem] sm:text-small sm:leading-[1.375rem]">
          <h2
            id="consent-title"
            className="mr-1 inline font-bold text-ink-900 sm:mr-0 sm:block sm:text-h3"
          >
            Vi bruger cookies
          </h2>
          <p className="inline text-ink-600 sm:mt-2 sm:block">
            til {purposeText(partners)} – kun hvis du siger ja.{" "}
            {showDetails ? null : (
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="font-medium text-accent-700 underline underline-offset-2"
              >
                Formål og partnere
              </button>
            )}
          </p>
        </div>

        {showDetails ? (
          <fieldset className="mt-3 space-y-3 rounded-lg bg-ink-50 p-3 sm:mt-4 sm:p-4">
            <legend className="sr-only">Vælg kategorier</legend>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked
                disabled
                className="mt-0.5 size-4 rounded accent-accent-600"
              />
              <span className="text-small">
                <span className="font-semibold text-ink-800">Nødvendige</span>
                <span className="block text-ink-500">
                  Kræves for at siden og formularerne virker. Kan ikke fravælges.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="mt-0.5 size-4 rounded accent-accent-600"
              />
              <span className="text-small">
                <span className="font-semibold text-ink-800">Statistik</span>
                <span className="block text-ink-500">
                  Hjælper os med at se, hvilke sider der er brugbare.
                </span>
                <PartnerLine
                  partners={partners.statistics}
                  empty="Ingen partnere er slået til lige nu. Vi tæller kun selv, hvor langt du når i forsikringstjekket."
                />
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className="mt-0.5 size-4 rounded accent-accent-600"
              />
              <span className="text-small">
                <span className="font-semibold text-ink-800">Markedsføring</span>
                <span className="block text-ink-500">
                  Bruges til at måle og målrette annoncer.
                </span>
                <PartnerLine
                  partners={partners.marketing}
                  empty="Ingen partnere er slået til lige nu. Vi husker kun selv, hvilken kampagne du kom fra."
                />
              </span>
            </label>
            <p className="text-caption text-ink-500">
              <Link href="/cookiepolitik" className="font-medium text-accent-700 underline">
                Læs om cookies
              </Link>
            </p>
          </fieldset>
        ) : null}

        <div
          className={`mt-2.5 grid gap-2 sm:mt-5 sm:flex sm:items-center sm:gap-2.5 ${
            showDetails ? "grid-cols-2" : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          }`}
        >
          {showDetails ? (
            <Button onClick={() => decide({ analytics, marketing })} className={compactButton}>
              Gem mit valg
            </Button>
          ) : (
            <Button
              onClick={() => decide({ analytics: true, marketing: true })}
              className={compactButton}
            >
              Accepter alle
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => decide({ analytics: false, marketing: false })}
            className={compactButton}
          >
            Kun nødvendige
          </Button>
          {!showDetails ? (
            <Button
              variant="ghost"
              onClick={() => setShowDetails(true)}
              className="h-10 px-2 text-small sm:h-auto sm:px-5 sm:text-body"
            >
              Tilpas
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Footer entry point for changing an existing choice. */
export function ReopenConsentButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("fx:consent-reopen"))}
      className="text-small text-ink-500 underline underline-offset-4 hover:text-ink-900"
    >
      Cookieindstillinger
    </button>
  );
}
