import type { CSSProperties } from "react";
import type { Slip } from "@/content/pageCopy";
import { cn } from "@/lib/utils/cn";

/**
 * "Markeringen" — the one recurring element on the front page and both
 * landing pages.
 *
 * A few lines of a policy, set in the document's own serif, with the line
 * that matters marked in green. The marker means one thing on this site: an
 * advisor would stop here. It is drawn once on load (the page's single
 * orchestrated motion) and simply present under reduced motion.
 *
 * ⚠️ Every slip shows "Eksempel". The amounts are invented to show the
 * method; they are not a customer's policy and the label is not optional.
 */
export function PolicySlip({
  slip,
  tone = "light",
  drawMark = false,
  className,
}: {
  slip: Slip;
  tone?: "light" | "dark";
  /**
   * Draw the marker on load. Only the slip in a page's first screen does:
   * that is the one orchestrated motion. Slips further down are already
   * marked when the reader reaches them.
   */
  drawMark?: boolean;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <figure
      className={cn(
        "rounded-lg border px-4 py-3.5 sm:px-5 sm:py-4",
        dark ? "border-white/15 bg-white/[0.04]" : "border-ink-100 bg-surface shadow-xs",
        className,
      )}
    >
      <figcaption
        className={cn(
          "flex items-center justify-between gap-3 text-small font-medium",
          dark ? "text-ink-300" : "text-ink-500",
        )}
      >
        <span>{slip.title}</span>
        <span
          className={cn(
            "rounded px-1.5 py-px text-caption font-semibold",
            dark ? "bg-white/10 text-ink-200" : "bg-ink-100 text-ink-600",
          )}
        >
          Eksempel
        </span>
      </figcaption>

      <dl className="mt-2.5">
        {slip.rows.map((row) => (
          <div
            key={row.label}
            className={cn(
              "flex items-baseline justify-between gap-4 border-t py-2.5",
              dark ? "border-white/10" : "border-ink-100",
            )}
          >
            <dt className={cn("text-small", dark ? "text-ink-300" : "text-ink-600")}>{row.label}</dt>
            <dd
              className={cn(
                "shrink-0 text-right font-policy tabular-nums",
                row.marked
                  ? "text-[1.1875rem] font-semibold sm:text-[1.3125rem]"
                  : cn("text-[1.0625rem]", dark ? "text-ink-200" : "text-ink-700"),
              )}
            >
              {row.marked ? (
                <span
                  style={
                    {
                      "--mark-color": dark ? "var(--color-marker-dark)" : "var(--color-marker)",
                    } as CSSProperties
                  }
                  className={cn(
                    "-mx-1.5 rounded-sm px-1.5 box-decoration-clone",
                    drawMark
                      ? "animate-mark"
                      : dark
                        ? "bg-[var(--color-marker-dark)]"
                        : "bg-[var(--color-marker)]",
                    dark ? "text-highlight" : "text-ink-900",
                  )}
                >
                  {row.value}
                </span>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      {slip.note ? (
        <p
          className={cn(
            "border-l-[3px] pl-3 text-small",
            dark ? "border-highlight text-ink-200" : "border-accent-600 text-ink-700",
          )}
        >
          {slip.note}
        </p>
      ) : null}
    </figure>
  );
}
