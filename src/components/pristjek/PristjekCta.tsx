"use client";

import { ArrowRight } from "@/components/marketing/original/Icons";
import { pristjekCopy as c } from "@/content/pristjek";
import { setPristjek, usePristjek } from "@/lib/pristjek/store";
import { trackCtaClick } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

/**
 * A button further down the page that picks the pristjek up where the
 * visitor left it: "Tjek din årspris" before they have started, "Fortsæt
 * pristjekket" mid-way, "Få din pris gennemgået" once they have a result
 * (which opens the contact step with their numbers already filled in).
 *
 * It scrolls to the calculator and moves focus to its current question, so
 * the answers given at the top are never asked again.
 */
export function PristjekCta({
  location,
  variant = "primary",
  className,
  yieldSticky = variant === "primary",
  tabIndex,
}: {
  tabIndex?: number;
  location: string;
  variant?: "primary" | "onDark" | "secondary";
  className?: string;
  /** Marks the button so the sticky mobile bar steps aside while it is on screen. Off for the header and the bar itself. */
  yieldSticky?: boolean;
}) {
  const s = usePristjek();
  const hasResult = s.step === "result" || s.step === "contact";
  const label = s.step === "done" ? c.resume.done : hasResult ? c.resume.result : s.touched ? c.resume.continue : c.resume.start;

  return (
    <a
      href="#pristjek"
      onClick={(e) => {
        const target = document.getElementById("pristjek");
        if (!target) return; // no calculator on this page: follow the link
        e.preventDefault();
        if (s.step === "result") setPristjek({ step: "contact" });
        trackCtaClick(location, label, "#pristjek");
        target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        // Focus the calculator's current question once it is on screen.
        window.setTimeout(() => (target.querySelector<HTMLElement>("h2[tabindex='-1']") ?? target).focus({ preventScroll: true }), 350);
        history.replaceState(null, "", "#pristjek");
      }}
      data-cta-primary={yieldSticky ? "" : undefined}
      tabIndex={tabIndex}
      className={cn(
        "inline-flex h-14 items-center justify-center gap-2 rounded-full px-7 text-body font-bold transition-colors",
        variant === "primary" && "shadow-cta bg-accent-600 text-navy hover:bg-accent-hover",
        variant === "onDark" && "bg-accent-600 text-navy hover:bg-accent-hover",
        variant === "secondary" && "border border-ink-200 bg-surface text-navy hover:border-navy",
        className,
      )}
    >
      {label} <ArrowRight className="size-4" />
    </a>
  );
}
