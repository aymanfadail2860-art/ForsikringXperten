"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ctaForPath, hasPristjek } from "@/config/cta";
import { PristjekCta } from "@/components/pristjek/PristjekCta";
import { originalContact } from "@/content/pageCopy";
import { useConsent } from "@/lib/analytics/useConsent";
import { trackCtaClick } from "@/lib/analytics/track";

/** Routes where a sticky CTA would compete with the page's own primary action. */
const HIDDEN_ON = ["/forsikringstjek", "/book", "/admin"];

/** Every public page shows the bar, as in the original. */
const HIDDEN_EXACT: string[] = [];

/**
 * Mobile sticky CTA.
 *
 * Appears only after the visitor has scrolled past the hero — showing it
 * immediately just covers content the user has not read yet. It also stays
 * hidden until a cookie choice has been made, so it never sits on top of the
 * consent dialog.
 *
 * It also steps aside for the page's own buttons. A section that already
 * offers the same action marks its button with `data-cta-primary`, and while
 * one of those is on screen this bar withdraws, so two green buttons never
 * ask for the same tap at once. An IntersectionObserver is used rather than
 * scroll arithmetic: it survives any section being moved, resized or removed,
 * costs nothing per scroll event, and needs no knowledge of the page's
 * layout.
 */
function subscribeToScroll(onStoreChange: () => void) {
  window.addEventListener("scroll", onStoreChange, { passive: true });
  return () => window.removeEventListener("scroll", onStoreChange);
}

/** Scroll position is external state — read it, do not mirror it into React. */
const isScrolledPastHero = () => window.scrollY > 400;

/**
 * Hand over before the page's own button reaches the edge, not at it. The
 * root is grown 96px past the bottom of the screen, so the bar has finished
 * leaving by the time the button it defers to is actually readable.
 */
const HANDOVER_MARGIN = "0px 0px 96px 0px";

export function StickyMobileCta() {
  const pathname = usePathname();
  const scrolledPastHero = useSyncExternalStore(
    subscribeToScroll,
    isScrolledPastHero,
    () => false,
  );
  const consentDecided = useConsent() !== null;

  /*
    The observation is tagged with the route it was made on, so a navigation
    to a page without marked buttons reads as "not yielding" without the
    effect having to reset anything — no setState in an effect body, and no
    window where a stale observation from the previous page still applies.
  */
  const [observed, setObserved] = useState({ pathname, onScreen: false });
  const yielding = observed.pathname === pathname && observed.onScreen;

  useEffect(() => {
    // Own green buttons, and forms the visitor may be filling in.
    const targets = document.querySelectorAll(
      "[data-cta-primary], [data-sticky-yield]",
    );
    if (targets.length === 0) return;
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onScreen.add(entry.target);
          else onScreen.delete(entry.target);
        }
        setObserved({ pathname, onScreen: onScreen.size > 0 });
      },
      { rootMargin: HANDOVER_MARGIN },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [pathname]);

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;
  if (HIDDEN_EXACT.includes(pathname)) return null;
  if (!scrolledPastHero || !consentDecided) return null;

  const cta = ctaForPath(pathname);

  return (
    <div
      // Kept mounted while yielding so the exit can be animated; the global
      // prefers-reduced-motion rule turns the transition off for visitors who
      // ask for that, and it then simply appears and disappears.
      aria-hidden={yielding}
      // Stable hooks: the bar is otherwise indistinguishable from the
      // header CTA, which carries the same label.
      data-sticky-cta=""
      data-yielding={yielding ? "" : undefined}
      className={`fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-ink-100 bg-canvas/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-[opacity,transform] duration-200 ease-out lg:hidden ${
        yielding
          ? "pointer-events-none translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      {hasPristjek(pathname) ? (
        <PristjekCta
          location="sticky_mobile"
          yieldSticky={false}
          tabIndex={yielding ? -1 : undefined}
          className="h-12 flex-1 px-5 shadow-[0_10px_24px_-10px_rgb(58_172_62/0.7)]"
        />
      ) : (
        <Link
          href={cta.href}
          tabIndex={yielding ? -1 : undefined}
          onClick={() =>
            trackCtaClick("sticky_mobile", cta.shortLabel, cta.href)
          }
          className="flex h-12 flex-1 items-center justify-center rounded-full bg-accent-600 px-5 text-body font-bold text-navy shadow-[0_10px_24px_-10px_rgb(58_172_62/0.7)]"
        >
          {cta.shortLabel}
        </Link>
      )}
      {/* The original's round call button, with the original's number (see
          docs/copy/arbejdsudkast.md — the number awaits confirmation). */}
      {originalContact.tel ? (
        <a
          href={`tel:${originalContact.tel}`}
          tabIndex={yielding ? -1 : undefined}
          onClick={() => trackCtaClick("sticky_mobile", "Ring til os", "tel")}
          className="grid size-12 shrink-0 place-items-center rounded-full border border-ink-100 bg-surface text-ink-900"
        >
          <span className="sr-only">Ring til os</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 18 18"
            fill="none"
            className="size-[18px]"
          >
            <path
              d="M6.2 2.5 4 2.6a1.6 1.6 0 0 0-1.5 1.7c.4 6 5.2 10.8 11.2 11.2a1.6 1.6 0 0 0 1.7-1.5l.1-2.2-3.2-1.2-1.6 1.6a8.6 8.6 0 0 1-4-4l1.6-1.6L7.4 2.5H6.2Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      ) : null}
    </div>
  );
}
