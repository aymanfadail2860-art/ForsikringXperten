import { expect, test, type Page } from "@playwright/test";

/**
 * The sticky mobile bar on the pristjek pages: it picks the pristjek up, and
 * steps aside whenever one of the page's own green buttons (or the pristjek
 * itself) is on screen, so two green buttons never ask for the same tap.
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

test.describe("sticky bar hands over to the page's own button", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile behaviour");

  const bar = (page: Page) => page.locator("[data-sticky-cta]");

  test("it appears below the pristjek, picks it up, and withdraws at the page's own button", async ({ page }) => {
    await page.goto("/erhverv");
    await acceptCookies(page);
    await expect(bar(page)).toHaveCount(0);
    await page
      .getByRole("heading", { name: "Spørgsmål, vi ofte stiller i jeres branche" })
      .evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).not.toHaveAttribute("data-yielding", "");
    await expect(bar(page).getByRole("link").first()).toHaveAttribute("href", "#pristjek");
    await expect(bar(page).getByRole("link").first()).toHaveText(/Tjek din årspris/);

    const offer = page.getByRole("main").locator("[data-cta-primary]").last();
    await offer.scrollIntoViewIfNeeded();
    await expect(bar(page)).toHaveAttribute("data-yielding", "");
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
