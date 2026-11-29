"use client";

import Link, { useLinkStatus } from "next/link";
import { offerReviewCta } from "@/config/cta";
import { trackCtaClick } from "@/lib/analytics/track";
import type { CtaLocation } from "@/lib/analytics/events";
import { cn } from "@/lib/utils/cn";

/**
 * Links into the forsikringstjek with the segment already chosen, so the tap
 * lands on the next relevant question.
 *
 * Feedback on tap is layered, because a throttled phone can sit ~950ms on the
 * old screen:
 *   0ms    `active:` — the press itself
 *   ~0ms   `useLinkStatus().pending` — spinner and "Åbner …" in the button
 *   ~150ms the route's `loading.tsx` shell takes over
 */

function Pending({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span>{label}</span>
      {pending ? (
        <>
          <svg aria-hidden="true" className="size-4 shrink-0 animate-spin" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
            <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span role="status" className="sr-only">
            Åbner forsikringstjekket
          </span>
        </>
      ) : null}
    </>
  );
}

/** The page's primary action. The sticky bottom bar yields while it is on screen. */
export function FunnelButton({
  label,
  href,
  location,
  className,
}: {
  label: string;
  href: string;
  location: CtaLocation;
  className?: string;
}) {
  return (
    <Link
      href={href}
      data-cta-primary=""
      onClick={() => trackCtaClick(location, label, href)}
      className={cn(
        "inline-flex min-h-[3.25rem] items-center justify-center gap-2.5 rounded-lg bg-accent-600 px-6 py-3",
        "text-center text-body font-semibold text-white shadow-sm transition-[background-color,transform] duration-150",
        "hover:bg-accent-700 active:scale-[0.99] active:bg-accent-700",
        className,
      )}
    >
      <Pending label={label} />
    </Link>
  );
}

/**
 * The third way in: the visitor already holds an offer and wants a second
 * opinion. A sentence with a link in it — never a second button.
 */
export function OfferReviewLink({
  lead,
  label,
  location,
  tone = "light",
}: {
  lead: string;
  label: string;
  location: CtaLocation;
  tone?: "light" | "dark";
}) {
  return (
    <p className={cn("text-small", tone === "dark" ? "text-ink-300" : "text-ink-600")}>
      {lead}{" "}
      <Link
        href={offerReviewCta.href}
        onClick={() => trackCtaClick(location, label, offerReviewCta.href)}
        className={cn(
          "font-semibold underline decoration-2 underline-offset-4",
          tone === "dark"
            ? "text-white decoration-highlight/60 hover:decoration-highlight"
            : "text-accent-700 decoration-accent-300 hover:decoration-accent-700",
        )}
      >
        {label}
      </Link>
    </p>
  );
}

/**
 * One of the front page's two ways on. Leads to the segment's landing page,
 * not into the funnel: the visitor picks Privat or Erhverv once, and the
 * landing page carries that choice into the forsikringstjek.
 *
 * Keeps `cta_location = "hero_starter"`, so clicks stay comparable with the
 * earlier front pages.
 */
export function SegmentEntry({
  label,
  detail,
  href,
  tone,
}: {
  label: string;
  detail: string;
  href: string;
  tone: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <Link
      href={href}
      onClick={() => trackCtaClick("hero_starter", label, href)}
      className={cn(
        "group flex min-h-[4.5rem] items-center justify-between gap-4 rounded-xl px-5 py-3 transition-[background-color,transform] duration-150 active:scale-[0.99] sm:min-h-[6rem] sm:px-6",
        dark
          ? "bg-navy text-white hover:bg-navy-soft"
          : "border border-ink-200 bg-surface-muted text-ink-900 hover:border-ink-300 hover:bg-ink-100",
      )}
    >
      <span className="min-w-0">
        <span className="block font-display text-[1.375rem] font-extrabold leading-tight tracking-[-0.02em] sm:text-[1.5rem]">
          {label}
        </span>
        <span className={cn("mt-0.5 block text-small", dark ? "text-ink-300" : "text-ink-600")}>
          {detail}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-600 text-white transition-transform duration-150 group-hover:translate-x-0.5"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="m6 3.5 4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
