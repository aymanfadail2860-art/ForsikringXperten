import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's default type scale. Our sizes
 * (`text-small`, `text-body` …) are custom, so without this it read them as
 * colours and removed the `text-white` next to them — every primary button
 * rendered navy text on green (≈3:1) instead of white (5.2:1).
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["caption", "small", "body", "body-lg", "h3", "h2", "h1", "display"] },
      ],
    },
  },
});

/** Merge conditional class names, letting later Tailwind utilities win. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
