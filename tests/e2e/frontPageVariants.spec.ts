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

/** /privat and /erhverv: the button that opens the forsikringstjek. */
const START_CTA = /^Start forsikringstjek$/;

const heroLink = (page: Page, name: string) =>
  page.getByRole("main").getByRole("link", { name }).first();

test.describe("front page (Lovable original)", () => {
  test("at 375 × 635 with the cookie banner open, the whole main button takes an ordinary tap", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 635 });
    await page.goto("/");
    await expect(page.getByRole("dialog", { name: "Vi bruger cookies" })).toBeVisible();
    const cta = page.getByRole("main").getByRole("link", { name: /^Book (gratis )?gennemgang/ }).first();
    const r = (await cta.boundingBox())!;
    // The banner's transparent frame used to swallow taps on the button's bottom edge.
    const onButton = await page.evaluate(
      ({ x, y, w, h }) =>
        [[x + h / 2, y + 2], [x + w / 2, y + h / 2], [x + w - h / 2, y + h - 2]].every(
          ([px, py]) => !!document.elementFromPoint(px!, py!)?.closest("a[data-cta-primary]"),
        ),
      { x: r.x, y: r.y, w: r.width, h: r.height },
    );
    expect(onButton).toBe(true);
    await cta.click({ position: { x: r.width - r.height / 2, y: r.height - 3 } });
    await expect(page).toHaveURL(/\/forsikringstjek/);
  });

  test("the savings card sits once, directly under the top section", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Din årlige besparelse")).toHaveCount(1);
    const card = page.getByRole("region", { name: "Eksempel på besparelse" });
    await expect(card).toContainText("Din årlige besparelse");
    const heroBottom = await page.locator("main section").first().evaluate((el) => el.getBoundingClientRect().bottom);
    const cardTop = await card.evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(cardTop - heroBottom)).toBeLessThan(2);
  });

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

  test("the call-me-back form validates in the browser before sending", async ({ page }) => {
    let posts = 0;
    await page.route("**/api/leads", (r) => {
      posts += 1;
      return r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
    });
    await page.goto("/#ring-op");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.getByRole("button", { name: "Ring mig op" }).click();
    await expect(form.getByText("Skriv dit navn")).toBeVisible();
    await expect(form.getByText("Du skal acceptere behandling af data")).toBeVisible();
    expect(posts).toBe(0);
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
    hook: /Hvad betaler du for dine forsikringer – og hvordan er du dækket\?/,
    cta: START_CTA,
    href: "/forsikringstjek?type=privat",
    nextStep: /Hvilke forsikringer/,
  },
  {
    path: "/erhverv",
    hook: /Passer jeres forsikringer stadig til det arbejde, I laver i dag\?/,
    cta: START_CTA,
    href: "/forsikringstjek?type=erhverv",
    nextStep: /Hvilken virksomhed drejer det sig om\?/,
  },
] as const;

test.describe("landing pages", () => {
  for (const l of LANDINGS) {
    test(`${l.path}: at 375 × 635 the whole main button sits above the open cookie banner`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 635 });
      await page.goto(`${l.path}?utm_source=facebook&utm_medium=paid_social`);
      const banner = page.getByRole("dialog", { name: "Vi bruger cookies" });
      await expect(banner).toBeVisible();
      const hero = page.getByRole("main").getByRole("link", { name: l.cta }).first();
      const h1 = page.getByRole("heading", { level: 1 });
      // Measure once the hero's fade-and-rise has settled.
      await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
      );
      const bannerTop = (await banner.locator("> div").boundingBox())!.y;
      const h1Box = (await h1.boundingBox())!;
      expect(h1Box.y + h1Box.height).toBeLessThanOrEqual(bannerTop);
      // The whole main button is above the banner — and nothing covers it.
      const heroBox = (await hero.boundingBox())!;
      expect(heroBox.y + heroBox.height).toBeLessThanOrEqual(bannerTop);
      const onTop = await page.evaluate(({ x, y, w, h }) =>
        [[x + h / 2, y + 2], [x + w - h / 2, y + h - 2], [x + w / 2, y + h / 2]].every(
          ([px, py]) => !!document.elementFromPoint(px!, py!)?.closest("a[data-cta-primary]"),
        ), { x: heroBox.x, y: heroBox.y, w: heroBox.width, h: heroBox.height });
      expect(onTop).toBe(true);
      // All three choices, accept and reject side by side at the same size.
      const accept = (await banner.getByRole("button", { name: "Accepter alle" }).boundingBox())!;
      const reject = (await banner.getByRole("button", { name: "Kun nødvendige" }).boundingBox())!;
      await expect(banner.getByRole("button", { name: "Tilpas" })).toBeVisible();
      expect(Math.abs(accept.y - reject.y)).toBeLessThan(1);
      expect(Math.abs(accept.width - reject.width)).toBeLessThan(1);
      expect(Math.abs(accept.height - reject.height)).toBeLessThan(1);
    });

    test(`${l.path}: "Bliv ringet op" lands on the call-me-back form`, async ({ page }) => {
      await page.goto(l.path);
      await acceptCookies(page);
      await page.getByRole("main").getByRole("link", { name: "Bliv ringet op" }).first().click();
      await expect(page).toHaveURL(/#ring-op$/);
      await expect(page.locator("#ring-op form").getByRole("textbox").first()).toBeInViewport();
    });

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
    await expect(page.getByRole("banner").getByRole("link", { name: START_CTA })).toHaveAttribute(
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

    const offer = page.getByRole("main").getByRole("link", { name: START_CTA }).last();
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
