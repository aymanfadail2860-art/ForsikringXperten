import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * Link preview image (Facebook, Instagram, LinkedIn, Messenger …) for a
 * landing page: the original logo, the brand colours and the page's approved
 * headline. Rendered once at build time — no request ever generates it.
 *
 * Plus Jakarta Sans is the site's own typeface (OFL, see
 * src/assets/og/OFL-plus-jakarta-sans.txt), embedded as WOFF because the
 * image renderer does not read WOFF2.
 */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const NAVY = "#011831";
const GREEN = "#3aac3e";
const GREEN_TEXT = "#287a2b"; // the site's green for text on light (5.2:1)
const CANVAS = "#fbfcfd";

// Fixed paths (no variables), so the bundler traces only these four files.
const png = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`;
const loadAssets = () =>
  Promise.all([
    readFile(join(process.cwd(), "public/brand/forsikringsxperten-skjold.png")).then(png),
    readFile(join(process.cwd(), "public/brand/forsikringsxperten-ordmaerke.png")).then(png),
    readFile(join(process.cwd(), "src/assets/og/plus-jakarta-sans-latin-700-normal.woff")),
    readFile(join(process.cwd(), "src/assets/og/plus-jakarta-sans-latin-800-normal.woff")),
  ]);

export async function landingOgImage({ eyebrow, headline }: { eyebrow: string; headline: string }) {
  const [shield, wordmark, bold, extraBold] = await loadAssets();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: CANVAS,
          padding: "64px 80px 0 80px",
          fontFamily: "Jakarta",
        }}
      >
        {/* Logo as in the site's top bar: shield beside the wordmark. */}
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shield} width={64} height={70} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={wordmark} width={339} height={42} alt="" />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: GREEN_TEXT,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              marginTop: 18,
              color: NAVY,
              fontSize: 68,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: -2,
              maxWidth: 1000,
            }}
          >
            {headline}
          </div>
        </div>

        {/* Brand band: navy with the green accent, as the site's closing band. */}
        <div style={{ display: "flex", height: 84, marginLeft: -80, marginRight: -80 }}>
          <div style={{ width: 300, background: GREEN }} />
          <div style={{ flex: 1, background: NAVY }} />
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Jakarta", data: bold, weight: 700, style: "normal" },
        { name: "Jakarta", data: extraBold, weight: 800, style: "normal" },
      ],
    },
  );
}
