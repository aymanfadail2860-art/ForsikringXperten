"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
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
 * Compact on phones (approved 2026-11-30): same text and the same three
 * choices, but a smaller heading, tighter type and the buttons on one line,
 * so a visitor arriving from an ad sees the page's headline and main button
 * above the banner. "Accepter alle" and "Kun nødvendige" share one row at
 * equal width. From the sm breakpoint up it is unchanged.
 */
/** 40px tall on phones (well above the 24px minimum target), unchanged from sm up. */
const compactButton =
  "h-10 px-2 text-small whitespace-nowrap sm:h-auto sm:min-w-44 sm:px-5 sm:text-body";

export function ConsentBanner() {
  // False during SSR and the first client render, so the banner never flashes
  // in front of someone who already made a choice.
  const open = useConsentPromptOpen();
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(true);

  if (!open) return null;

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
      className="fixed inset-x-0 bottom-0 z-50 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
    >
      <div className="mx-auto max-h-[85dvh] max-w-content overflow-y-auto rounded-xl border border-ink-200 bg-surface px-3.5 py-3 shadow-lg sm:max-h-none sm:p-6">
        {/* On phones the heading runs into the text (a run-in head), saving a line. */}
        <div className="text-[0.8125rem] leading-[1.1rem] sm:text-small sm:leading-[1.375rem]">
          <h2
            id="consent-title"
            className="mr-1 inline font-bold text-ink-900 sm:mr-0 sm:block sm:text-h3"
          >
            Vi bruger cookies
          </h2>
          <p className="inline text-ink-600 sm:mt-2 sm:block">
            Nødvendige cookies får siden til at fungere. Statistik og markedsføring bruger vi
            kun, hvis du siger ja — og du kan altid ændre dit valg igen.{" "}
            <Link href="/cookiepolitik" className="font-medium text-accent-700 underline">
              Læs om cookies
            </Link>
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
              </span>
            </label>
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
