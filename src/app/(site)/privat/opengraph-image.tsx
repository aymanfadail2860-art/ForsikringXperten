import { landingOgImage, ogContentType, ogSize } from "@/lib/seo/ogImage";
import { privatCopy } from "@/content/pageCopy";

/** Link preview for /privat: logo, brand colours and the approved headline. */
export const alt = privatCopy.headline;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return landingOgImage({ eyebrow: "Privat", headline: privatCopy.headline });
}
