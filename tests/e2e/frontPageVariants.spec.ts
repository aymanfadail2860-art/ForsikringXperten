import { expect, test, type Page } from "@playwright/test";

/**
 * The front page and the two segment landing pages (Lovable design).
 *
 * The front page ships in two versions that differ only in the headline
 * ("/" and "/forside-b"). Both lead to /privat and /erhverv, and each landing
 * page carries its segment into the forsikringstjek. These tests hold that
 * chain together, plus the sticky bottom bar's handover to the page's own
 * button — a timing behaviour, and exactly the kind that regresses silently.
 *
 * Button texts carry "gratis" only once it is documented, so they are matched
 * with an optional "gratis".
 */

async function acceptCookies(page: Page) {
  const accept = page.getByRole("button", { name: "Accepter alle" });
  try {
    await accept.waitFor({ state: "visible", timeout: 10_000 });
    await accept.click();
  } catch {
    // Already decided in this context.
  }
}

type Pushed = Record<string, unknown>;
const pushed = (page: Page) =>
  page.evaluate(() => (window as unknown as { dataLayer?: Pushed[] }).dataLayer ?? []);

const VARIANTS = [
  { path: "/", hook: "Betaler du for meget for dine forsikringer?" },
  { path: "/forside-b", hook: "Hvad betaler du for – og hvad står du selv med?" },
] as const;

const PRIVAT_CTA = /^Book (gratis )?gennemgang$/;
const BOOK = /^Book gratis gennemgang$/;
const ERHVERV_CTA = /^Book (gratis )?risikogennemgang$/;

const heroLink = (page: Page, name: string) =>
  page.getByRole("main").getByRole("link", { name }).first();

test.describe("front page (Lovable original)", () => {
  for (const variant of VARIANTS) {
    test(`${variant.path}: headline, badge and both hero buttons on the first screen`, async ({ page }) => {
      await page.goto(variant.path);
      await acceptCookies(page);

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(variant.hook);
      await expect(page.getByText("4,9/5 baseret på 500+ kunder")).toBeInViewport();
      await expect(heroLink(page, "Book gratis gennemgang")).toBeInViewport();
      await expect(heroLink(page, "Bliv ringet op")).toBeVisible();
    });
  }

  test("each version shows only its own headline", async ({ page }) => {
    await page.goto("/");
    await acceptCookies(page);
    await expect(page.getByText(VARIANTS[1].hook)).toHaveCount(0);

    await page.goto("/forside-b");
    await expect(page.getByText(VARIANTS[0].hook)).toHaveCount(0);
  });

  test("the b-version is kept out of the index", async ({ page }) => {
    const response = await page.goto("/forside-b");
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("every original section is on the page", async ({ page }) => {
    await page.goto("/");
    await acceptCookies(page);
    for (const h of [
      "Sådan fungerer det",
      "Beregn din besparelse",
      "Rådgivning du kan stole på",
      "Vi rådgiver privat og erhverv",
      "Kunder der allerede sparer",
      "Bliv ringet op af en ekspert",
      "Klar til at se, hvad du kan spare?",
    ]) {
      await expect(page.getByRole("heading", { name: h, exact: true })).toHaveCount(1);
    }
    for (const t of ["Jesper H.", "Louise B.", "Anders M.", "Familien Kjær, Aarhus", "Nordvest Byg ApS", "Gennemsnitlig kundetilfredshed"]) {
      await expect(page.getByRole("main").getByText(t).first()).toBeVisible();
    }
  });

  test("the segment cards lead to /privat and /erhverv, tracked", async ({ page }) => {
    for (const path of ["/", "/forside-b"]) {
      await page.goto(path);
      await acceptCookies(page);
      await heroLink(page, "Se erhvervsforsikringer").click();
      await expect(page).toHaveURL(/\/erhverv$/);
      expect(await pushed(page)).toContainEqual(
        expect.objectContaining({ event: "cta_click", cta_location: "hero_starter", cta_href: "/erhverv" }),
      );
      await page.goto(path);
      await heroLink(page, "Se privatforsikringer").click();
      await expect(page).toHaveURL(/\/privat$/);
    }
  });

  test("the savings calculator gives the original estimate", async ({ page }) => {
    await page.goto("/#beregner");
    await acceptCookies(page);
    const calc = page.locator("#beregner");
    await calc.getByRole("button", { name: /^privat/i }).click();
    await calc.getByRole("button", { name: "Videre" }).click();
    await calc.getByRole("button", { name: "Bil", exact: true }).click();
    await calc.getByRole("button", { name: "Videre" }).click();
    await calc.getByRole("button", { name: "Se min besparelse" }).click();
    // Bil 6.200 kr. × 9–27 % × 1,125, rounded to hundreds.
    await expect(calc.getByText("600–1.900 kr.")).toBeVisible();
    await expect(calc.getByRole("heading", { name: "Få din præcise besparelse" })).toBeVisible();
  });

  test("the call-me-back form validates and thanks — and, as in the original, sends nothing", async ({ page }) => {
    const posts: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().includes("/api/leads")) posts.push(r.url());
    });
    await page.goto("/#ring-op");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.getByRole("button", { name: "Ring mig op" }).click();
    await expect(form.getByText("Skriv dit navn")).toBeVisible();
    await expect(form.getByText("Du skal acceptere behandling af data")).toBeVisible();

    await form.getByLabel("Navn").fill("Test Person");
    await form.getByLabel("Telefon").fill("12345678");
    await form.getByLabel("E-mail").fill("test@example.com");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Ring mig op" }).click();
    await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
    expect(posts).toHaveLength(0);
  });

  test("the bottom bar shows on the front page too, with the call button", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the bar is mobile-only");
    await page.goto("/");
    await acceptCookies(page);
    await page
      .getByRole("heading", { name: "Kunder der allerede sparer" })
      .evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    const bar = page.locator("[data-sticky-cta]");
    await expect(bar).toBeVisible();
    await expect(bar.getByRole("link", { name: "Ring til os" })).toHaveAttribute("href", "tel:+4570123456");
  });
});

const LANDINGS = [
  {
    path: "/privat",
    hook: /Dine privatforsikringer – gennemgået gratis/,
    cta: PRIVAT_CTA,
    href: "/forsikringstjek?type=privat",
    nextStep: /Hvilke forsikringer/,
  },
  {
    path: "/erhverv",
    hook: /Er virksomheden både overforsikret og underdækket\?/,
    cta: ERHVERV_CTA,
    href: "/forsikringstjek?type=erhverv",
    nextStep: /Hvilken virksomhed drejer det sig om\?/,
  },
] as const;

test.describe("landing pages", () => {
  for (const l of LANDINGS) {
    test(`${l.path}: works on its own, straight from an ad`, async ({ page }) => {
      await page.route("**/api/funnel-events", (route) => route.fulfill({ status: 204 }));
      // A campaign visitor who never saw the front page.
      await page.goto(`${l.path}?utm_source=facebook&utm_medium=paid_social`);
      await acceptCookies(page);

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(l.hook);
      await expect(page.getByText(/Typisk besparelse:/).first()).toBeVisible();
      const hero = page.getByRole("main").getByRole("link", { name: l.cta }).first();
      await expect(hero).toBeInViewport();
      await expect(hero).toHaveAttribute("href", l.href);

      // Every way into the funnel on the page goes to this segment's flow.
      const funnelHrefs = await page
        .getByRole("main")
        .locator('a[href^="/forsikringstjek"]')
        .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(funnelHrefs.length).toBeGreaterThan(2);
      for (const h of funnelHrefs) expect(h).toBe(l.href);

      await hero.click();
      await expect(page).toHaveURL(new RegExp(l.href.replace("?", "\\?")));
      await expect(page.getByRole("heading", { name: l.nextStep })).toBeVisible();
      const events = await pushed(page);
      expect(events).toContainEqual(
        expect.objectContaining({ event: "cta_click", cta_location: "segment_hero" }),
      );
      expect(events.some((e) => e.event === "lead_flow_started")).toBe(true);
    });

    test(`${l.path}: the offer button is tracked separately`, async ({ page }) => {
      await page.route("**/api/funnel-events", (route) => route.fulfill({ status: 204 }));
      await page.goto(l.path);
      await acceptCookies(page);
      const offer = page.getByRole("main").getByRole("link", { name: l.cta }).last();
      await offer.scrollIntoViewIfNeeded();
      await offer.click();
      await expect(page).toHaveURL(new RegExp(l.href.replace("?", "\\?")));
      expect(await pushed(page)).toContainEqual(
        expect.objectContaining({ event: "cta_click", cta_location: "segment_offer" }),
      );
    });
  }

  test("the header button carries the segment on a landing page", async ({ page, isMobile }) => {
    test.skip(isMobile, "the header button is desktop-only; the bar covers mobile");
    await page.goto("/erhverv");
    await acceptCookies(page);
    await expect(page.getByRole("banner").getByRole("link", { name: BOOK })).toHaveAttribute(
      "href",
      "/forsikringstjek?type=erhverv",
    );
  });
});

test.describe("sticky bar hands over to the page's own button", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile behaviour");

  const bar = (page: Page) => page.locator("[data-sticky-cta]");

  test("it appears in the story and withdraws at the offer", async ({ page }) => {
    await page.goto("/erhverv");
    await acceptCookies(page);
    await expect(bar(page)).toHaveCount(0);

    await page
      .getByRole("heading", { name: "Brancher vi rådgiver" })
      .evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).not.toHaveAttribute("data-yielding", "");
    await expect(bar(page).getByRole("link").first()).toHaveAttribute("href", "/forsikringstjek?type=erhverv");

    const offer = page.getByRole("main").getByRole("link", { name: ERHVERV_CTA }).last();
    await offer.scrollIntoViewIfNeeded();
    await expect(bar(page)).toHaveAttribute("data-yielding", "");
    await expect(bar(page)).not.toBeInViewport();
    await expect(offer).toBeInViewport();
  });

  for (const path of ["/privat", "/erhverv"]) {
    test(`${path}: scrolling slowly in both directions never shows two orange buttons`, async ({
      page,
    }) => {
      await page.goto(path);
      await acceptCookies(page);

      const buttons = page.getByRole("main").locator("[data-cta-primary]");
      const offer = buttons.last();
      const target =
        (await offer.evaluate((el) => el.getBoundingClientRect().top)) +
        (await page.evaluate(() => window.scrollY));

      const check = async () => {
        const yielding =
          (await bar(page).count()) === 0 ||
          (await bar(page).getAttribute("data-yielding")) !== null;
        const anyVisible = await buttons.evaluateAll((els) =>
          els.some((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
          }),
        );
        if (anyVisible) expect(yielding).toBe(true);
      };

      for (let y = target - 900; y <= target + 300; y += 60) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(90);
        await check();
      }
      for (let y = target + 300; y >= 0; y -= 60) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(90);
        await check();
      }
    });
  }

  test("the bar never rests on the last footer links", async ({ page }) => {
    await page.goto("/privat");
    await acceptCookies(page);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(bar(page)).toBeVisible();

    const barBox = await bar(page).boundingBox();
    expect(barBox).not.toBeNull();
    const links = page.locator("footer a");
    for (let i = 0; i < (await links.count()); i += 1) {
      const box = await links.nth(i).boundingBox();
      if (!box) continue;
      if (box.y + box.height < 0 || box.y > barBox!.y + barBox!.height) continue;
      expect(box.y + box.height, `footer link ${i} sits under the bar`).toBeLessThanOrEqual(
        barBox!.y + 1,
      );
    }
  });
});
