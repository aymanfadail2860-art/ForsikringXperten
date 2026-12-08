import { expect, test, type Page } from "@playwright/test";

/**
 * Campaign tracking follows the marketing choice (2026-11-30):
 *  - before a choice and after "Kun nødvendige": nothing about the campaign is
 *    written to the browser and the lead is sent without it — but it is sent,
 *    with contact details, segment and form;
 *  - after "Accepter alle": utm_* and fbclid are stored and sent;
 *  - after withdrawing marketing: the stored campaign data and Meta's cookies
 *    are deleted, Meta is told to stop, and the next lead carries neither.
 */

const AD = "/erhverv?utm_source=facebook&utm_medium=paid_social&utm_campaign=erhverv-test&fbclid=IwTEST123";

/** Stand-in for the Meta Pixel: records calls, sends nothing. */
async function stubPixel(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __fbq: unknown[][]; fbq: (...a: unknown[]) => void };
    w.__fbq = [];
    w.fbq = (...a: unknown[]) => void w.__fbq.push(a);
  });
}

function captureLeads(page: Page) {
  const bodies: Record<string, unknown>[] = [];
  void page.route("**/api/funnel-events", (r) => r.fulfill({ status: 204 }));
  void page.route("**/api/leads", async (r) => {
    bodies.push(JSON.parse(r.request().postData() ?? "{}"));
    await r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true,"leadId":"x"}' });
  });
  return bodies;
}

const stored = (page: Page) =>
  page.evaluate(() => ({
    first: localStorage.getItem("fx_attribution"),
    last: localStorage.getItem("fx_attribution_last"),
    cookies: document.cookie,
  }));

async function sendCallback(page: Page) {
  const form = page.locator("#ring-op form");
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel("Navn").fill("Testa Testesen");
  await form.getByLabel("Telefon").fill("12345678");
  await form.getByLabel("E-mail").fill("test@example.com");
  await form.getByLabel("Virksomhed").fill("Test ApS");
  // Centre the controls: before a choice the cookie banner covers the bottom.
  const center = (l: ReturnType<Page["locator"]>) => l.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const consent = form.getByRole("checkbox");
  await center(consent);
  await consent.check();
  const send = form.getByRole("button", { name: "Ring mig op" });
  await center(send);
  await send.click();
  await expect(page.getByText(/vi har modtaget din henvendelse/).first()).toBeVisible();
}

const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "fbclid", "referrer"];

test.describe("campaign tracking follows the marketing choice", () => {
  test("before any choice: nothing stored, lead sent without campaign", async ({ page }) => {
    const bodies = captureLeads(page);
    await page.goto(AD);
    await expect(page.getByRole("dialog", { name: "Vi bruger cookies" })).toBeVisible();
    expect((await stored(page)).first).toBeNull();

    await sendCallback(page);
    const b = bodies[0]!;
    expect(b).toMatchObject({ leadType: "erhverv", formSource: "ring_op_erhverv", phone: "12345678" });
    const attribution = b.attribution as Record<string, unknown>;
    expect(attribution.landing_page).toBe("/erhverv");
    for (const k of campaignKeys) expect(attribution[k]).toBeUndefined();
    expect(b.meta).toBeUndefined();
    expect((await stored(page)).first).toBeNull();
  });

  test('"Kun nødvendige": nothing stored, lead sent without campaign', async ({ page }) => {
    const bodies = captureLeads(page);
    await page.goto(AD);
    await page.getByRole("button", { name: "Kun nødvendige" }).click();
    await page.goto("/erhverv");
    const s = await stored(page);
    expect(s.first).toBeNull();
    expect(s.last).toBeNull();

    await sendCallback(page);
    const attribution = bodies[0]!.attribution as Record<string, unknown>;
    expect(attribution.landing_page).toBe("/erhverv");
    for (const k of campaignKeys) expect(attribution[k]).toBeUndefined();
    expect(bodies[0]!.meta).toBeUndefined();
  });

  test("accepting later in the same visit stores what the ad link carried", async ({ page }) => {
    await page.goto(AD);
    expect((await stored(page)).first).toBeNull();
    await page.getByRole("button", { name: "Accepter alle" }).click();
    await expect.poll(async () => (await stored(page)).first).toContain("erhverv-test");
    expect((await stored(page)).first).toContain("IwTEST123");
  });

  test("withdrawing marketing clears campaign data and Meta's cookies and stops Meta", async ({
    page,
  }) => {
    await stubPixel(page);
    const bodies = captureLeads(page);
    await page.goto(AD);
    await page.getByRole("button", { name: "Accepter alle" }).click();
    await expect.poll(async () => (await stored(page)).first).toContain("IwTEST123");
    // What the Pixel would have set.
    await page.evaluate(() => {
      document.cookie = "_fbp=fb.1.1700000000000.1; path=/";
      document.cookie = "_fbc=fb.1.1700000000000.IwTEST123; path=/";
    });

    // Withdraw from the footer.
    await page.getByRole("button", { name: "Cookieindstillinger" }).click();
    await page.getByRole("dialog", { name: "Vi bruger cookies" }).getByRole("button", { name: "Kun nødvendige" }).click();

    await expect.poll(async () => (await stored(page)).first).toBeNull();
    const s = await stored(page);
    expect(s.last).toBeNull();
    expect(s.cookies).not.toContain("_fbp=");
    expect(s.cookies).not.toContain("_fbc=");
    const calls = await page.evaluate(() => (window as unknown as { __fbq: unknown[][] }).__fbq);
    expect(calls).toContainEqual(["consent", "revoke"]);

    // The next lead goes through — without campaign and without Meta.
    await sendCallback(page);
    const b = bodies[0]!;
    const attribution = b.attribution as Record<string, unknown>;
    for (const k of campaignKeys) expect(attribution[k]).toBeUndefined();
    expect(b.meta).toBeUndefined();
    const after = await page.evaluate(() => (window as unknown as { __fbq: unknown[][] }).__fbq);
    expect(after.filter((c) => c[1] === "Lead")).toHaveLength(0);
  });
});

test.describe("questionnaire step statistics follow the statistics choice", () => {
  const stepEvents = (page: Page) => {
    const sent: unknown[] = [];
    void page.route("**/api/funnel-events", async (r) => {
      sent.push(JSON.parse(r.request().postData() ?? "{}"));
      await r.fulfill({ status: 204 });
    });
    return sent;
  };
  const sessionNumber = (page: Page) => page.evaluate(() => sessionStorage.getItem("fx_funnel_session"));

  test("before a choice and after \"Kun nødvendige\": no session number, no step events", async ({ page }) => {
    const sent = stepEvents(page);
    await page.goto("/forsikringstjek?type=privat");
    await page.getByRole("checkbox", { name: "Bil" }).check();
    await page.getByRole("button", { name: "Fortsæt" }).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.getByRole("button", { name: "Fortsæt" }).click();
    await expect(page.getByText("Trin 2 af 4")).toBeVisible();
    expect(await sessionNumber(page)).toBeNull();

    await page.getByRole("button", { name: "Kun nødvendige" }).click();
    await page.getByRole("button", { name: "← Tilbage" }).click();
    await expect(page.getByText("Trin 1 af 4")).toBeVisible();
    expect(await sessionNumber(page)).toBeNull();
    expect(sent).toHaveLength(0);
  });

  test("with statistics: steps are counted; withdrawing removes the session number", async ({ page }) => {
    const sent = stepEvents(page);
    await page.goto("/forsikringstjek?type=privat");
    await page.getByRole("button", { name: "Accepter alle" }).click();
    await page.getByRole("checkbox", { name: "Bil" }).check();
    await page.getByRole("button", { name: "Fortsæt" }).click();
    await expect.poll(() => sent.length).toBeGreaterThan(0);
    expect(await sessionNumber(page)).not.toBeNull();

    await page.getByRole("button", { name: "Cookieindstillinger" }).evaluate((el) => (el as HTMLElement).click());
    await page.getByRole("dialog", { name: "Vi bruger cookies" }).getByRole("button", { name: "Kun nødvendige" }).click();
    await expect.poll(() => sessionNumber(page)).toBeNull();
    const before = sent.length;
    await page.getByRole("button", { name: "← Tilbage" }).click();
    await expect(page.getByText("Trin 1 af 4")).toBeVisible();
    expect(sent.length).toBe(before);
  });
});
