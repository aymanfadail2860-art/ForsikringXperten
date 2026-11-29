"use client";

import Link, { useLinkStatus } from "next/link";
import { offerReviewCta } from "@/config/cta";
import { trackCtaClick } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";
import type { CtaLocation } from "@/lib/analytics/events";

/**
 * The buttons inside the hero's two doors.
 *
 * Each is a link that pre-answers step one of the forsikringstjek, so one tap
 * lands on the next relevant question. They keep the `hero_starter` location
 * the earlier hero used, so `cta_location` stays comparable across releases.
 *
 * Feedback on tap is layered, because a throttled phone can sit ~950ms on the
 * old screen:
 *   0ms    `active:` — the press itself
 *   ~0ms   `useLinkStatus().pending` — spinner and "Åbner …" in the button
 *   ~150ms the route's `loading.tsx` shell takes over
 */

function DoorButtonBody({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span>{label}</span>
      {pending ? (
        <>
          <svg
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin"
            viewBox="0 0 16 16"
            fill="none"
          >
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

export function DoorButton({
  label,
  href,
  location = "hero_starter",
  className,
}: {
  label: string;
  href: string;
  location?: CtaLocation;
  className?: string;
}) {
  return (
    <Link
      href={href}
      // The sticky bottom bar steps aside while a button offering the same
      // action is on screen.
      data-cta-primary=""
      onClick={() => trackCtaClick(location, label, href)}
      className={cn(
        "flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-lg bg-accent-600 px-5 py-3",
        "text-center text-body font-semibold text-white shadow-sm transition-[background-color,transform] duration-150",
        "hover:bg-accent-700 active:scale-[0.99] active:bg-accent-700",
        className,
      )}
    >
      <DoorButtonBody label={label} />
    </Link>
  );
}

/**
 * The third way in: the visitor already holds an offer and wants a second
 * opinion. Quieter than the doors — a smaller audience — but on the first
 * screen, because it is exactly what a "modbud" ad can make someone want.
 */
export function OfferReviewLink() {
  return (
    <Link
      href={offerReviewCta.href}
      onClick={() => trackCtaClick("hero_starter", offerReviewCta.label, offerReviewCta.href)}
      className="inline-flex min-h-11 items-center text-body font-semibold text-accent-700 underline decoration-accent-300 decoration-2 underline-offset-4 transition-colors hover:decoration-accent-700 active:opacity-70"
    >
      {offerReviewCta.label}
    </Link>
  );
}
