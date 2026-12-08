"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { PrimaryCta } from "@/components/ui/CtaLink";
import { Container } from "@/components/ui/Layout";
import { mainNav } from "@/config/navigation";
import { ctaForPath, hasPristjek } from "@/config/cta";
import { PristjekCta } from "@/components/pristjek/PristjekCta";
import { cn } from "@/lib/utils/cn";

/**
 * Site header, after the Lovable reference.
 *
 * Desktop: wordmark, plain links in the middle, one orange button.
 * Mobile: wordmark and a round menu button only — the page's own button and
 * the sticky bar carry the action. The menu is a plain list of links with one
 * full-width orange button underneath.
 *
 * On /privat and /erhverv the button carries the segment (`ctaForPath`).
 */
export function Header() {
  const pathname = usePathname();
  const cta = ctaForPath(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close on navigation. Adjusting state during render (rather than in an
  // effect) avoids a frame where the old menu is still open.
  const [renderedPath, setRenderedPath] = useState(pathname);
  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setMobileOpen(false);
  }

  // Body scroll lock while the mobile panel is open, and Escape to close.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink-100/80 bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/75">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <Logo priority />

            <nav aria-label="Hovedmenu" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "block rounded-full px-3.5 py-2 text-[0.9375rem] font-medium transition-colors",
                        isActive(item.href)
                          ? "bg-surface-muted text-ink-900"
                          : "text-ink-600 hover:text-ink-900",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden lg:block">
              {hasPristjek(pathname) ? (
                <PristjekCta
                  location="header"
                  yieldSticky={false}
                  className="h-11 px-5 text-[0.9375rem] shadow-none"
                />
              ) : (
                <PrimaryCta
                  location="header"
                  size="md"
                  label={cta.shortLabel}
                  href={cta.href}
                  className="h-11 px-5 text-[0.9375rem]"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className="grid size-11 place-items-center rounded-full border border-ink-100 bg-surface text-ink-900 shadow-sm lg:hidden"
            >
              <span className="sr-only">
                {mobileOpen ? "Luk menu" : "Åbn menu"}
              </span>
              {mobileOpen ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m4 4 10 10M14 4 4 14"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 5h12M3 9h12M3 13h12"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </Container>
      </header>

      {/*
        Rendered outside <header> on purpose: the header uses backdrop-filter,
        which makes it the containing block for fixed descendants — the panel
        would be trapped inside the 4rem header box instead of covering the
        viewport.
      */}
      {mobileOpen ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain bg-canvas lg:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobilmenu">
              <ul>
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="block rounded-xl px-3 py-3.5 text-[1.0625rem] font-medium text-ink-900 hover:bg-surface-muted"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-3" onClickCapture={() => setMobileOpen(false)}>
              {hasPristjek(pathname) ? (
                <PristjekCta
                  location="header"
                  yieldSticky={false}
                  className="w-full"
                />
              ) : (
                <PrimaryCta
                  location="header"
                  fullWidth
                  label={cta.label}
                  href={cta.href}
                />
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </>
  );
}
