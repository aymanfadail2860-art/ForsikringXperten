import { expect, test, type Page, type Request, type Route } from "@playwright/test";

/**
 * The pristjek at the top of /, /privat and /erhverv (rebuilt 2026-12-08).
 *
 *   - its first real step works on a 375 × 635 screen with the cookie banner open
 *   - the result (the visitor's own yearly price) comes before any contact field
 *   - buttons further down pick it up where the visitor left it
 *   - "Jeg kender ikke min pris" leads to a callback without amounts
 *   - the lead carries the answers; the thank-you only after a confirmed save
 *   - /privat?forsikring=bil opens on the car amount (the car ad)
 *
 * Fictitious test data only.
 */

async function acceptCookies(page: Page) {
  const accept = page.getByRole("button", { name: "Accepter alle" });
  try {
    await accept.waitFor({ state: "visible", timeout: 10_000 });
    await accept.click();
  } catch {
    // Already decided.
  }
}

type Body = Record<string, unknown>;

function captureLeads(page: Page, answer: (n: number) => { status: number; body: Body } = () => ({ status: 200, body: { ok: true, leadId: "t" } })) {
  const bodies: Body[] = [];
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  let held = false;
  page.route("**/api/leads", async (route: Route, request: Request) => {
    bodies.push(request.postDataJSON() as Body);
    if (held) await gate;
    const a = answer(bodies.length);
    await route.fulfill({ status: a.status, contentType: "application/json", body: JSON.stringify(a.body) });
  });
  return {
    bodies,
    hold: () => (held = true),
    release: () => release(),
  };
}

const pt = (page: Page) => page.locator("#pristjek");

/** True when an ordinary tap at the centre and both ends of the element reaches it. */
async function tappable(page: Page, selector: string) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel)!;
    const r = el.getBoundingClientRect();
    const pts = [
      [r.left + 6, r.top + r.height / 2],
      [r.left + r.width / 2, r.top + r.height / 2],
      [r.right - 6, r.top + r.height / 2],
    ];
    return pts.every(([x, y]) => el.contains(document.elementFromPoint(x!, y!)));
  }, selector);
}

const FIRST_STEPS = [
  { path: "/", heading: "Hvad vil du tjekke?", first: '#pristjek [data-first-step] button' },
  { path: "/privat", heading: "Hvilke forsikringer betaler du for?", first: '#pristjek [data-first-step] button[aria-pressed]' },
  { path: "/erhverv", heading: "Hvilke forsikringer har virksomheden?", first: '#pristjek [data-first-step] button[aria-pressed]' },
  { path: "/privat?forsikring=bil", heading: "Skriv beløbet fra din opkrævning", first: "#pristjek input" },
] as const;

test.describe("first screen at 375 × 635 with the cookie banner open", () => {
  for (const s of FIRST_STEPS) {
    test(`${s.path}: the first step is visible and takes a tap`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 635 });
      await page.goto(s.path);
      const banner = page.getByRole("dialog", { name: "Vi bruger cookies" });
      await expect(banner).toBeVisible();
      await expect(pt(page).getByRole("heading", { name: s.heading })).toBeVisible();
      const bannerTop = (await banner.locator("> div").boundingBox())!.y;
      const first = page.locator(s.first).first();
      const box = (await first.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(bannerTop);
      expect(await tappable(page, s.first)).toBe(true);
      // An ordinary tap works before any cookie choice.
      await first.click();
      if (s.path === "/") await expect(pt(page).getByRole("heading", { name: "Hvilke forsikringer betaler du for?" })).toBeVisible();
      else if (s.path.includes("bil")) await expect(first).toBeFocused();
      else await expect(first).toHaveAttribute("aria-pressed", "true");
    });
  }

  test("the car link shows its own headline and the button above the banner", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 635 });
    await page.goto("/privat?forsikring=bil");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hvad betaler du for din bilforsikring om året?");
    const banner = page.getByRole("dialog", { name: "Vi bruger cookies" });
    const bannerTop = (await banner.locator("> div").boundingBox())!.y;
    const next = pt(page).getByRole("button", { name: "Se min årspris" });
    const b = (await next.boundingBox())!;
    expect(b.y + b.height).toBeLessThanOrEqual(bannerTop);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/privat$/);
  });
});

test.describe("pristjek journeys", () => {
  test("A: car ad → amount → yearly price → callback with the numbers attached", async ({ page }) => {
    const api = captureLeads(page);
    await page.goto("/privat?forsikring=bil&utm_source=facebook&utm_campaign=p1-bil");
    await acceptCookies(page);
    const box = pt(page);
    await box.getByLabel("Bil", { exact: true }).fill("850");
    await expect(box.getByText("= 10.200 kr. om året")).toBeVisible();
    await box.getByRole("button", { name: "Se min årspris" }).click();

    // The result comes before any contact field.
    await expect(box.getByText("10.200 kr.").first()).toBeVisible();
    await expect(box.getByLabel("Telefon")).toHaveCount(0);
    await expect(box.getByText("Regneeksempel")).toBeVisible();
    await expect(box.getByText("1.020 kr. mindre om året – 85 kr. om måneden")).toBeVisible();
    await box.getByText("Sådan er tallet regnet").click();
    await expect(box.getByText("Bil: 850 kr. pr. md. × 12 = 10.200 kr.")).toBeVisible();

    await box.getByRole("button", { name: "Få en rådgiver til at gennemgå min pris" }).click();
    await expect(box.getByRole("heading", { name: "Få din pris gennemgået" })).toBeVisible();
    await box.getByLabel("Navn").fill("Testa Testesen");
    await box.getByLabel("Telefon").fill("12 34 56 78");
    await box.getByLabel("E-mail").fill("testa@example.com");
    await box.getByRole("checkbox").check();
    await box.getByRole("button", { name: "Ring mig op" }).click();
    await expect(box.getByText(/vi har modtaget din henvendelse/)).toBeVisible();

    expect(api.bodies).toHaveLength(1);
    const b = api.bodies[0]!;
    expect(b.formSource).toBe("beregner");
    expect(b.leadType).toBe("privat");
    expect(b.calculator).toMatchObject({
      products: ["bil"],
      prices: [{ product: "bil", amount: 850, period: "md" }],
      unknownPrice: false,
      totalYearly: 10200,
      scenarioPct: 10,
    });
    expect((b.attribution as Body).utm_campaign).toBe("p1-bil");
  });

  test("C: start at the top, scroll, resume from a later button, edit the amount, result updates", async ({ page }) => {
    await page.goto("/");
    await acceptCookies(page);
    const box = pt(page);
    await box.getByRole("button", { name: /Mine egne forsikringer/ }).click();
    await box.getByRole("button", { name: "Bil" }).click();
    await box.getByRole("button", { name: "Indbo" }).click();
    await box.getByRole("button", { name: "Videre til beløb" }).click();
    await box.getByLabel("Bil", { exact: true }).fill("850");

    // Leave half-way, read on, come back from the example section.
    const later = page.locator("#eksempel-h").locator("xpath=ancestor::section").getByRole("link", { name: "Fortsæt pristjekket" }).last();
    await later.scrollIntoViewIfNeeded();
    await expect(later).toBeVisible();
    await later.click();
    await expect(box.getByRole("heading", { name: "Hvad betaler du?" })).toBeInViewport();
    await expect(box.getByLabel("Bil", { exact: true })).toHaveValue("850");

    await box.getByLabel("Indbo", { exact: true }).fill("2400");
    await box.getByRole("radiogroup", { name: /indbo/i }).getByRole("radio", { name: "pr. år" }).click();
    await expect(box.getByText("12.600 kr.").first()).toBeVisible();
    await box.getByRole("button", { name: "Se min årspris" }).click();
    await expect(box.getByText("12.600 kr.").first()).toBeVisible();

    // Edit the amount on the result: it updates live.
    await box.getByText("Ret beløb").click();
    await box.getByLabel("Bil", { exact: true }).last().fill("900");
    await expect(box.getByText("13.200 kr.").first()).toBeVisible();
    await box.getByRole("radio", { name: "15 %" }).click();
    await expect(box.getByText("1.980 kr. mindre om året – 165 kr. om måneden")).toBeVisible();

    // A later button now offers the review, and opens the contact step with the numbers.
    const band = page.getByRole("link", { name: "Få din pris gennemgået" }).last();
    await band.scrollIntoViewIfNeeded();
    await band.click();
    await expect(box.getByRole("heading", { name: "Få din pris gennemgået" })).toBeInViewport();
    await expect(box.getByText("13.200 kr.").first()).toBeVisible();
  });

  test("C: the answers survive a reload in the same tab", async ({ page }) => {
    await page.goto("/erhverv");
    await acceptCookies(page);
    const box = pt(page);
    await box.getByRole("button", { name: "Erhvervsansvar" }).click();
    await box.getByRole("button", { name: "Videre til beløb" }).click();
    await box.getByLabel("Erhvervsansvar", { exact: true }).fill("1.250");
    await page.reload();
    await expect(box.getByLabel("Erhvervsansvar", { exact: true })).toHaveValue("1.250");
    await expect(box.getByText("= 15.000 kr. om året")).toBeVisible();
  });

  test("D: 'Jeg kender ikke min pris' → help on where to look → callback without amounts", async ({ page }) => {
    const api = captureLeads(page);
    await page.goto("/erhverv");
    await acceptCookies(page);
    const box = pt(page);
    await box.getByRole("button", { name: "Firmabiler" }).click();
    await box.getByRole("button", { name: "Videre til beløb" }).click();
    await box.getByRole("button", { name: "Jeg kender ikke min pris" }).click();
    await expect(box.getByRole("heading", { name: /du behøver ikke kende beløbet/ })).toBeVisible();
    await expect(box.getByText(/Betalingsservice/)).toBeVisible();
    await box.getByRole("button", { name: "Bliv ringet op uden beløb" }).click();
    await box.getByLabel("Navn").fill("Testa Testesen");
    await box.getByLabel("Telefon").fill("12345678");
    await box.getByLabel("E-mail").fill("testa@example.com");
    await box.getByLabel("Virksomhed").fill("Testfirma ApS");
    await box.getByRole("checkbox").check();
    await box.getByRole("button", { name: "Ring mig op" }).click();
    await expect(box.getByText(/vi har modtaget din henvendelse/)).toBeVisible();
    expect(api.bodies[0]!.calculator).toMatchObject({ products: ["flaade"], unknownPrice: true });
    expect(api.bodies[0]!.leadType).toBe("erhverv");
  });

  test("F: invalid amounts are named, and the result waits for a valid one", async ({ page }) => {
    await page.goto("/privat?forsikring=bil");
    await acceptCookies(page);
    const box = pt(page);
    const input = box.getByLabel("Bil", { exact: true });
    await input.fill("abc");
    await expect(box.getByText("Skriv beløbet i hele kroner, fx 850")).toBeVisible();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(box.getByRole("button", { name: "Se min årspris" })).toBeDisabled();
    await input.fill("9999999");
    await expect(box.getByText(/nul for meget/)).toBeVisible();
    await input.fill("850 kr.");
    await expect(box.getByRole("button", { name: "Se min årspris" })).toBeEnabled();
  });

  test("F: a failed first send keeps everything, a double tap sends once, thank-you only after the save", async ({ page }) => {
    const api = captureLeads(page, (n) =>
      n === 1
        ? { status: 503, body: { ok: false, error: "Vi kunne ikke gemme din henvendelse lige nu. Prøv igen om lidt." } }
        : { status: 200, body: { ok: true, leadId: "t" } },
    );
    await page.goto("/privat?forsikring=bil");
    await acceptCookies(page);
    const box = pt(page);
    await box.getByLabel("Bil", { exact: true }).fill("700");
    await box.getByRole("button", { name: "Se min årspris" }).click();
    await box.getByRole("button", { name: "Få en rådgiver til at gennemgå min pris" }).click();
    await box.getByLabel("Navn").fill("Testa Testesen");
    await box.getByLabel("Telefon").fill("12345678");
    await box.getByLabel("E-mail").fill("testa@example.com");
    await box.getByRole("checkbox").check();
    await box.getByRole("button", { name: "Ring mig op" }).click();
    await expect(box.getByRole("alert")).toHaveText(/kunne ikke gemme din henvendelse/);
    await expect(box.getByText(/vi har modtaget din henvendelse/)).toHaveCount(0);
    await expect(box.getByLabel("Navn")).toHaveValue("Testa Testesen");

    api.hold();
    await box.getByRole("button", { name: "Ring mig op" }).dblclick();
    await expect(box.getByRole("button", { name: /Sender/ })).toBeDisabled();
    await expect(box.getByText(/vi har modtaget din henvendelse/)).toHaveCount(0);
    api.release();
    await expect(box.getByText(/vi har modtaget din henvendelse/)).toBeVisible();
    expect(api.bodies).toHaveLength(2);
    expect(api.bodies[1]!.submissionId).toBe(api.bodies[0]!.submissionId);
  });

  test("E: works with 'Kun nødvendige' – calculator and enquiry, no campaign stored", async ({ page }) => {
    const api = captureLeads(page);
    await page.goto("/privat?forsikring=bil&utm_source=facebook&utm_campaign=p1-bil");
    await page.getByRole("button", { name: "Kun nødvendige" }).click();
    const box = pt(page);
    await box.getByLabel("Bil", { exact: true }).fill("850");
    await box.getByRole("button", { name: "Se min årspris" }).click();
    await box.getByRole("button", { name: "Få en rådgiver til at gennemgå min pris" }).click();
    await box.getByLabel("Navn").fill("Testa Testesen");
    await box.getByLabel("Telefon").fill("12345678");
    await box.getByLabel("E-mail").fill("testa@example.com");
    await box.getByRole("checkbox").check();
    await box.getByRole("button", { name: "Ring mig op" }).click();
    await expect(box.getByText(/vi har modtaget din henvendelse/)).toBeVisible();
    const attr = (api.bodies[0]!.attribution ?? {}) as Body;
    expect(attr.utm_campaign).toBeUndefined();
    expect(await page.evaluate(() => localStorage.getItem("fx_attribution"))).toBeNull();
  });
});

test.describe("buttons that pick the pristjek up", () => {
  test("header and sticky bar say what happens and go to the pristjek", async ({ page, isMobile }) => {
    await page.goto("/erhverv");
    await acceptCookies(page);
    if (isMobile) {
      // A stretch with no green button of the page's own: the bar is there.
      await page.getByRole("heading", { name: "Spørgsmål, vi ofte stiller i jeres branche" }).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
      const bar = page.locator("[data-sticky-cta]");
      await expect(bar).toBeVisible();
      await expect(bar).not.toHaveAttribute("data-yielding", "");
    }
    const btn = isMobile ? page.locator("[data-sticky-cta] a").first() : page.getByRole("banner").getByRole("link", { name: "Tjek din årspris" });
    if (!isMobile) await page.evaluate(() => window.scrollTo({ top: 2400, behavior: "instant" }));
    await expect(btn).toHaveText(/Tjek din årspris/);
    await btn.click();
    await expect(page).toHaveURL(/#pristjek$/);
    await expect(pt(page).getByRole("heading", { name: "Hvilke forsikringer har virksomheden?" })).toBeInViewport();
  });

  test("'Vil du hellere bare ringes op?' lands on the callback form", async ({ page }) => {
    await page.goto("/privat");
    await acceptCookies(page);
    await page.getByRole("link", { name: "Vil du hellere bare ringes op?" }).click();
    await expect(page).toHaveURL(/#ring-op$/);
    await expect(page.locator("#ring-op form").getByRole("textbox").first()).toBeInViewport();
  });

  test("the front page's doors lead to /privat and /erhverv", async ({ page }) => {
    await page.goto("/");
    await acceptCookies(page);
    await page.getByRole("link", { name: /Se, hvordan vi gennemgår privatforsikringer/ }).click();
    await expect(page).toHaveURL(/\/privat$/);
    await expect(pt(page).getByRole("heading", { name: "Hvilke forsikringer betaler du for?" })).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: /Se, hvordan vi gennemgår erhvervsforsikringer/ }).click();
    await expect(page).toHaveURL(/\/erhverv$/);
  });
});

test.describe("pages say only what holds", () => {
  for (const path of ["/", "/privat", "/erhverv"]) {
    test(`${path}: no unconfirmed numbers, ratings or placeholder contact details`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator("body").innerText();
      for (const bad of ["4,9", "500+", "5.000+", "4.300 kr.", "27 %", "Certificeret", "24 timer", "70 12 34 56", "CVR 00000000", "op til 35"]) {
        expect(text, `${path} shows "${bad}"`).not.toContain(bad);
      }
      expect(await page.locator('a[href^="tel:"]').count()).toBe(0);
    });
  }
});
