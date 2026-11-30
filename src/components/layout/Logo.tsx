import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

/**
 * ForsikringsXperten's logo, from the original logo file.
 *
 * The original is a circle with the shield-and-X above the wordmark and a
 * tagline. At header size that wordmark would be a few pixels tall, so the
 * web variants are cut from the original's own elements — nothing redrawn:
 *
 *   public/brand/forsikringsxperten-skjold.png     shield + X  (430 × 469)
 *   public/brand/forsikringsxperten-ordmaerke.png  wordmark    (960 × 119)
 *   public/brand/forsikringsxperten-logo.png       stacked, as in the original, without circle and tagline (960 × 609)
 *
 * `horizontal` (top bar) sets the shield beside the wordmark; `stacked`
 * (footer) keeps the original arrangement. Each element keeps its own
 * proportions. The shield alone is the favicon (src/app/icon.png).
 */
const SHIELD = { src: "/brand/forsikringsxperten-skjold.png", w: 430, h: 469 };
const WORDMARK = { src: "/brand/forsikringsxperten-ordmaerke.png", w: 960, h: 119 };
const STACKED = { src: "/brand/forsikringsxperten-logo.png", w: 960, h: 609 };

export function Logo({
  variant = "horizontal",
  priority = false,
  className,
}: {
  variant?: "horizontal" | "stacked";
  /** The top-bar logo is above the fold on every page. */
  priority?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center", className)}
      aria-label="ForsikringsXperten — til forsiden"
    >
      {variant === "stacked" ? (
        <Image
          src={STACKED.src}
          alt=""
          width={STACKED.w}
          height={STACKED.h}
          className="h-auto w-[13.5rem]"
        />
      ) : (
        <span className="inline-flex items-center gap-2 sm:gap-2.5">
          <Image
            src={SHIELD.src}
            alt=""
            width={SHIELD.w}
            height={SHIELD.h}
            priority={priority}
            className="h-[2.125rem] w-auto sm:h-[2.375rem]"
          />
          <Image
            src={WORDMARK.src}
            alt=""
            width={WORDMARK.w}
            height={WORDMARK.h}
            priority={priority}
            className="h-[1.0625rem] w-auto sm:h-[1.25rem]"
          />
        </span>
      )}
    </Link>
  );
}
