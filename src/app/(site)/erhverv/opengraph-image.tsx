import { landingOgImage, ogContentType, ogSize } from "@/lib/seo/ogImage";
import { erhvervCopy } from "@/content/pageCopy";

/** Link preview for /erhverv: logo, brand colours and the approved headline. */
export const alt = erhvervCopy.headline;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return landingOgImage({ eyebrow: "Erhverv", headline: erhvervCopy.headline });
}
