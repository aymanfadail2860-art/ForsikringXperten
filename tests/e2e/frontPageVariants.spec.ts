import { expect, test, type Page } from "@playwright/test";

/**
 * The front page and the two segment landing pages.
 *
 * The front page ships in two versions that differ only in the headline
 * ("/" and "/forside-b"). Both lead to /privat and /erhverv, and each landing
 * page carries its segment into the forsikringstjek. These tests hold that
 * chain together, plus the sticky bottom bar's handover to the page's own
 * button — a timing behaviour, and exactly the kind that regresses silently.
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
  { path: "/", hook: "Du kender prisen på dine forsikringer." },
  { path: "/forside-b", hook: "Hvad betaler du for – og hvad står du selv med?" },
] as const;

const entry = (page: Page, name: "Privat" | "Erhverv") =>
  page.getByRole("main").getByRole("link", { name: new RegExp(`^${name}`) });

test.describe("front page", () => {
  for (const variant of VARIANTS) {
    test(`${variant.path}: the question, the example and both ways on, on the first screen`, async ({
      page,
    }) => {
      await page.goto(variant.path);
      await acceptCookies(page);

      await expect(page.getByRole("heading", { level: 1 })).toContainText(variant.hook);
      await expect(page.getByText("Det, du selv betaler pr. skade")).toBeInViewport();
      await expect(page.getByText("Eksempel", { exact: true })).toBeVisible();
      await expect(entry(page, "Privat")).toBeInViewport();
      await expect(entry(page, "Erhverv")).toBeInViewport();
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

  test("nothing but the story and the choice sits between header and footer", async ({ page }) => {
    await page.goto("/");
    await acceptCookies(page);
    // The earlier sections are gone from the front page.
    await expect(page.getByRole("main").getByRole("heading")).toHaveCount(2);
    await expect(page.getByRole("main").locator("[data-cta-primary]")).toHaveCount(0);
  });

  test("an entry is tracked and lands on its own page, from both versions", async ({ page }) => {
    for (const path of ["/", "/forside-b"]) {
      await page.goto(path);
      await acceptCookies(page);
      await entry(page, "Erhverv").click();
      await expect(page).toHaveURL(/\/erhverv$/);
      expect(await pushed(page)).toContainEqual(
        expect.objectContaining({ event: "cta_click", cta_location: "hero_starter", cta_href: "/erhverv" }),
      );

      await page.goto(path);
      await entry(page, "Privat").click();
      await expect(page).toHaveURL(/\/privat$/);
    }
  });

  test("no bottom bar on the front page, even at the footer", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the bar is mobile-only");
    await page.goto("/");
    await acceptCookies(page);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(300);
    await expect(page.locator("[data-sticky-cta]")).toHaveCount(0);
  });
});

const LANDINGS = [
  {
    path: "/privat",
    hook: "Forsikringen er lige trukket.",
    cta: "Få gennemgået mine forsikringer",
    href: "/forsikringstjek?type=privat",
    nextStep: /Hvilke forsikringer/,
  },
  {
    path: "/erhverv",
    hook: "Hvornår fik firmaets forsikringer sidst et modbud?",
    cta: "Få et modbud til mit firma",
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

      await expect(page.getByRole("heading", { level: 1 })).toContainText(l.hook);
      const hero = page.getByRole("main").getByRole("link", { name: l.cta }).first();
      await expect(hero).toBeInViewport();
      await expect(hero).toHaveAttribute("href", l.href);
      // One action: every green page button on the page says the same thing.
      const buttons = page.getByRole("main").locator("[data-cta-primary]");
      await expect(buttons).toHaveCount(2);
      for (const b of await buttons.all()) await expect(b).toHaveText(l.cta);

      await hero.click();
      await expect(page).toHaveURL(new RegExp(l.href.replace("?", "\\?")));
      await expect(page.getByRole("heading", { name: l.nextStep })).toBeVisible();
      const events = await pushed(page);
      expect(events).toContainEqual(
        expect.objectContaining({ event: "cta_click", cta_location: "segment_hero", cta_label: l.cta }),
      );
      expect(events.some((e) => e.event === "lead_flow_started")).toBe(true);
    });

    test(`${l.path}: the button after the story is tracked separately`, async ({ page }) => {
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
    await page.goto("/erhverv");
    await acceptCookies(page);
    const header = page.getByRole("banner");
    const link = isMobile
      ? header.getByRole("link", { name: "Forsikringstjek" })
      : header.getByRole("link", { name: "Få et modbud til mit firma" });
    await expect(link).toHaveAttribute("href", "/forsikringstjek?type=erhverv");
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
      .getByRole("heading", { name: "Det ville vi spørge dig om" })
      .evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).not.toHaveAttribute("data-yielding", "");
    await expect(bar(page).getByRole("link")).toHaveAttribute("href", "/forsikringstjek?type=erhverv");

    const offer = page.getByRole("main").getByRole("link", { name: "Få et modbud til mit firma" }).last();
    await offer.scrollIntoViewIfNeeded();
    await expect(bar(page)).toHaveAttribute("data-yielding", "");
    await expect(bar(page)).not.toBeInViewport();
    await expect(offer).toBeInViewport();
  });

  for (const path of ["/privat", "/erhverv"]) {
    test(`${path}: scrolling slowly in both directions never shows two green buttons`, async ({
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
            return r.bottom > 0 && r.top < window.innerHeight;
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
