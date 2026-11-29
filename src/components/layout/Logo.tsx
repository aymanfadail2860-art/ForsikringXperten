import Link from "next/link";
import { cn } from "@/lib/utils/cn";

/**
 * Wordmark, as in the reference: a navy disc with a shield, and
 * "Forsikring" + an orange "x" + "perten".
 */
export function Logo({
  onDark = false,
  className,
}: {
  onDark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Forsikringxperten — til forsiden"
    >
      <span
        className={cn(
          "grid size-8 place-items-center rounded-full sm:size-9",
          onDark ? "bg-white/10" : "bg-navy",
        )}
      >
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 1.9 3.6 4.3v5.4c0 3.8 2.6 6.8 6.4 8.4 3.8-1.6 6.4-4.6 6.4-8.4V4.3L10 1.9Z"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="m7.4 9.9 1.9 1.9 3.4-3.6"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "text-[1.0625rem] font-bold tracking-[-0.02em] sm:text-[1.1875rem]",
          onDark ? "text-white" : "text-ink-900",
        )}
      >
        Forsikring<span className="text-accent-500">x</span>perten
      </span>
    </Link>
  );
}
