"use client";

import Link, { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { trackCtaClick } from "@/lib/analytics/track";
import type { CtaLocation } from "@/lib/analytics/events";
import { cn } from "@/lib/utils/cn";

/**
 * Buttons and links for the front page and the landing pages, styled after
 * the Lovable reference: orange pill with an arrow, white pill with a hairline
 * border.
 *
 * Feedback on tap is layered, because a throttled phone can sit ~950ms on the
 * old screen:
 *   0ms    `active:` — the press itself
 *   ~0ms   `useLinkStatus().pending` — spinner replaces the arrow
 *   ~150ms the funnel route's `loading.tsx` shell takes over
 */

export function Arrow({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("size-4 shrink-0", className)} viewBox="0 0 16 16" fill="none">
      <path d="M3 8h9.5M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Body({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span>{children}</span>
      {pending ? (
        <>
          <svg aria-hidden="true" className="size-4 shrink-0 animate-spin" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
            <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span role="status" className="sr-only">
            Åbner siden
          </span>
        </>
      ) : arrow ? (
        <Arrow />
      ) : null}
    </>
  );
}

const pill =
  "inline-flex h-14 items-center justify-center gap-2.5 rounded-full px-8 text-center text-body font-bold transition-[background-color,border-color,transform] duration-150 active:scale-[0.99]";

/**
 * A pill link. `primary` marks the page's own main action, which the sticky
 * bottom bar steps aside for while it is on screen.
 */
export function PillLink({
  href,
  label,
  location,
  variant = "primary",
  primaryAction = variant === "primary",
  arrow = variant === "primary",
  className,
}: {
  href: string;
  label: string;
  location: CtaLocation;
  variant?: "primary" | "secondary" | "onDark";
  primaryAction?: boolean;
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      {...(primaryAction ? { "data-cta-primary": "" } : {})}
      onClick={() => trackCtaClick(location, label, href)}
      className={cn(
        pill,
        variant === "primary" &&
          "bg-accent-600 text-white shadow-[0_12px_30px_-12px_rgb(229_90_0/0.7)] hover:bg-accent-700",
        variant === "secondary" &&
          "border border-ink-100 bg-surface/80 text-ink-900 shadow-sm hover:border-ink-200 hover:bg-surface",
        variant === "onDark" && "border border-white/25 bg-white/15 text-white hover:bg-white/25",
        className,
      )}
    >
      <Body arrow={arrow}>{label}</Body>
    </Link>
  );
}

/** A small bold text link with an arrow, used at the bottom of cards. */
export function CardLink({
  href,
  label,
  location,
  className,
}: {
  href: string;
  label: string;
  location: CtaLocation;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={() => trackCtaClick(location, label, href)}
      className={cn(
        "inline-flex items-center gap-2 text-small font-bold text-ink-900 transition-colors hover:text-accent-700",
        className,
      )}
    >
      <Body arrow>{label}</Body>
    </Link>
  );
}
