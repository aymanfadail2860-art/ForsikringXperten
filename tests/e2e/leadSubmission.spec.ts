import { expect, test, type Locator, type Page, type Request, type Route } from "@playwright/test";

/**
 * Every way a visitor can send their details, followed to the lead intake.
 *
 *   ring_op_forside  front page   "Bliv ringet op af en ekspert" (asks privat/erhverv)
 *   ring_op_privat   /privat      "Få dine privatforsikringer tjekket"
 *   ring_op_erhverv  /erhverv     "Få en erhvervsgennemgang"
 *   beregner         front page   the savings calculator's result
 *   forsikringstjek  /forsikringstjek  (covered in leadFunnel.spec.ts)
 *
 * The thank-you must appear only after the server has answered ok; a failed
 * send must keep the visitor's input and be retryable; a double tap must not
 * send twice. Most tests answer /api/leads in the browser so the server's
 * answer can be timed; the last one hits the real intake.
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

const PERSON = { name: "Testa Testesen", phone: "12 34 56 78", email: "testa@example.com" };

async function fill(form: Locator, company?: string) {
  await form.getByLabel("Navn").fill(PERSON.name);
  await form.getByLabel("Telefon").fill(PERSON.phone);
  await form.getByLabel("E-mail").fill(PERSON.email);
  if (company) await form.getByLabel("Virksomhed").fill(company);
  await form.getByRole("checkbox").check();
}

type Body = Record<string, unknown>;

/** Holds /api/leads until `release()`; records every request body. */
function holdLeads(page: Page, answer: (n: number) => { status: number; body: Body }) {
  const bodies: Body[] = [];
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  page.route("**/api/leads", async (route: Route, request: Request) => {
    bodies.push(request.postDataJSON() as Body);
    const n = bodies.length;
    if (n === 1) await gate;
    const a = answer(n);
    await route.fulfill({ status: a.status, contentType: "application/json", body: JSON.stringify(a.body) });
  });
  return { bodies, release };
}

const PATHS = [
  {
    name: "front page",
    url: "/?utm_source=facebook&utm_medium=paid_social&utm_campaign=test",
    form: (p: Page) => p.locator("#ring-op form"),
    button: "Ring mig op",
    formSource: "ring_op_forside",
    leadType: "privat",
    segment: "Privat",
  },
  {
    name: "/privat",
    url: "/privat",
    form: (p: Page) => p.locator("#ring-op form"),
    button: "Ring mig op",
    formSource: "ring_op_privat",
    leadType: "privat",
  },
  {
    name: "/erhverv",
    url: "/erhverv",
    form: (p: Page) => p.locator("#ring-op form"),
    button: "Kontakt mig om erhverv",
    formSource: "ring_op_erhverv",
    leadType: "erhverv",
    company: "Testfirma ApS",
  },
] as const;

test.describe("call-back forms send to the lead intake", () => {
  for (const path of PATHS) {
    test(`${path.name}: thank-you only after the server has stored the lead`, async ({ page }) => {
      const api = holdLeads(page, () => ({ status: 200, body: { ok: true, leadId: "test-lead" } }));
      await page.goto(path.url);
      await acceptCookies(page);
      const form = path.form(page);
      await form.scrollIntoViewIfNeeded();
      await fill(form, "company" in path ? path.company : undefined);
      if ("segment" in path) await form.getByRole("radio", { name: path.segment }).check();
      await form.getByRole("button", { name: path.button }).click();

      // Sent, not yet answered: no thank-you.
      await expect(form.getByRole("button", { name: /Sender/ })).toBeDisabled();
      await expect(page.getByText("Tak for din henvendelse")).toHaveCount(0);

      api.release();
      await expect(page.getByText("Tak for din henvendelse")).toBeVisible();

      expect(api.bodies).toHaveLength(1);
      const b = api.bodies[0]!;
      expect(b.form).toBe("callback");
      expect(b.formSource).toBe(path.formSource);
      expect(b.leadType).toBe(path.leadType);
      expect(b.name).toBe(PERSON.name);
      expect(b.consent).toBe(true);
      expect(b.submissionId).toMatch(/^[0-9a-f-]{36}$/);
      if ("company" in path) expect(b.company).toBe(path.company);
      if (path.name === "front page") {
        expect((b.attribution as Body).utm_source).toBe("facebook");
      }
    });
  }

  test("front page: the segment question starts empty, on one line, and is required", async ({ page }) => {
    let posts = 0;
    await page.route("**/api/leads", (r) => {
      posts += 1;
      return r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
    });
    await page.goto("/");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.scrollIntoViewIfNeeded();

    const group = form.getByRole("group", { name: "Gælder det dig privat eller din virksomhed?" });
    const privat = group.getByRole("radio", { name: "Privat" });
    const erhverv = group.getByRole("radio", { name: "Erhverv" });
    await expect(privat).not.toBeChecked();
    await expect(erhverv).not.toBeChecked();
    // Side by side at every width, phones included.
    const a = (await group.locator("label").nth(0).boundingBox())!;
    const b = (await group.locator("label").nth(1).boundingBox())!;
    expect(Math.abs(a.y - b.y)).toBeLessThan(2);
    expect(b.x).toBeGreaterThan(a.x + a.width - 1);

    await fill(form);
    await form.getByRole("button", { name: "Ring mig op" }).click();
    await expect(form.getByText("Vælg privat eller erhverv")).toBeVisible();
    expect(posts).toBe(0);
  });

  for (const [label, value] of [["Privat", "privat"], ["Erhverv", "erhverv"]] as const) {
    test(`front page: choosing ${label} sends leadType ${value} from ring_op_forside`, async ({ page }) => {
      const api = holdLeads(page, () => ({ status: 200, body: { ok: true, leadId: "test-lead" } }));
      await page.goto("/");
      await acceptCookies(page);
      const form = page.locator("#ring-op form");
      await form.scrollIntoViewIfNeeded();
      await form.getByRole("radio", { name: label }).check();
      await fill(form);
      await form.getByRole("button", { name: "Ring mig op" }).click();
      api.release();
      await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
      expect(api.bodies).toHaveLength(1);
      expect(api.bodies[0]!.formSource).toBe("ring_op_forside");
      expect(api.bodies[0]!.leadType).toBe(value);
    });
  }

  test("front page: a failed send keeps the segment choice and the input", async ({ page }) => {
    const api = holdLeads(page, (n) =>
      n === 1
        ? { status: 503, body: { ok: false, error: "Vi kunne ikke gemme din henvendelse lige nu. Prøv igen om lidt." } }
        : { status: 200, body: { ok: true, leadId: "test-lead" } },
    );
    await page.goto("/");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.scrollIntoViewIfNeeded();
    await form.getByRole("radio", { name: "Erhverv" }).check();
    await fill(form);
    await form.getByRole("button", { name: "Ring mig op" }).click();
    api.release();
    await expect(form.getByRole("alert")).toHaveText(/kunne ikke gemme din henvendelse/);
    await expect(form.getByRole("radio", { name: "Erhverv" })).toBeChecked();
    await expect(form.getByRole("radio", { name: "Privat" })).not.toBeChecked();
    await expect(form.getByLabel("Navn")).toHaveValue(PERSON.name);
    await form.getByRole("button", { name: "Ring mig op" }).click();
    await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
    expect(api.bodies.map((b) => b.leadType)).toEqual(["erhverv", "erhverv"]);
    expect(api.bodies[1]!.submissionId).toBe(api.bodies[0]!.submissionId);
  });

  test("the calculator's form sends the segment and the answers", async ({ page }) => {
    const api = holdLeads(page, () => ({ status: 200, body: { ok: true, leadId: "test-lead" } }));
    await page.goto("/#beregner");
    await acceptCookies(page);
    const calc = page.locator("#beregner");
    await calc.getByRole("button", { name: /^erhverv/i }).click();
    await calc.getByRole("button", { name: "Videre" }).click();
    await calc.getByRole("button", { name: "Erhvervsansvar" }).click();
    await calc.getByRole("button", { name: "Arbejdsskade" }).click();
    await calc.getByRole("button", { name: "Videre" }).click();
    await calc.getByLabel("Nuværende selskab (valgfri)").fill("Testselskab");
    await calc.getByRole("button", { name: "Se min besparelse" }).click();

    const form = calc.locator("form");
    await fill(form, "Testfirma ApS");
    await form.getByRole("button", { name: "Send og få min besparelse" }).click();
    await expect(page.getByText("Tak for din henvendelse")).toHaveCount(0);
    api.release();
    await expect(page.getByText("Tak for din henvendelse")).toBeVisible();

    const b = api.bodies[0]!;
    expect(b.formSource).toBe("beregner");
    expect(b.leadType).toBe("erhverv");
    expect(b.calculator).toEqual({
      products: ["ansvar", "arbejdsskade"],
      revenueMio: 5,
      employees: 5,
      provider: "Testselskab",
    });
  });

  test("a failed send keeps the input, says so, and can be retried with the same id", async ({ page }) => {
    const api = holdLeads(page, (n) =>
      n === 1
        ? { status: 503, body: { ok: false, error: "Vi kunne ikke gemme din henvendelse lige nu. Prøv igen om lidt." } }
        : { status: 200, body: { ok: true, leadId: "test-lead" } },
    );
    await page.goto("/privat");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.scrollIntoViewIfNeeded();
    await fill(form);
    await form.getByRole("button", { name: "Ring mig op" }).click();
    api.release();

    await expect(form.getByRole("alert")).toHaveText(/kunne ikke gemme din henvendelse/);
    await expect(page.getByText("Tak for din henvendelse")).toHaveCount(0);
    await expect(form.getByLabel("Navn")).toHaveValue(PERSON.name);
    await expect(form.getByLabel("Telefon")).toHaveValue(PERSON.phone);
    await expect(form.getByLabel("E-mail")).toHaveValue(PERSON.email);
    await expect(form.getByRole("checkbox")).toBeChecked();

    await form.getByRole("button", { name: "Ring mig op" }).click();
    await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
    expect(api.bodies).toHaveLength(2);
    expect(api.bodies[1]!.submissionId).toBe(api.bodies[0]!.submissionId);
  });

  test("a double tap sends once", async ({ page }) => {
    const api = holdLeads(page, () => ({ status: 200, body: { ok: true, leadId: "test-lead" } }));
    await page.goto("/erhverv");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.scrollIntoViewIfNeeded();
    await fill(form, "Testfirma ApS");
    await form.getByRole("button", { name: "Kontakt mig om erhverv" }).dblclick();
    await page.waitForTimeout(300);
    api.release();
    await expect(page.getByText("Tak for din henvendelse")).toBeVisible();
    expect(api.bodies).toHaveLength(1);
  });

  test("against the real intake: without a database the form says so and keeps the input", async ({ page }) => {
    // No route mock — this goes to the deployed /api/leads.
    await page.goto("/privat");
    await acceptCookies(page);
    const form = page.locator("#ring-op form");
    await form.scrollIntoViewIfNeeded();
    await fill(form);
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/leads") && r.request().method() === "POST"),
      form.getByRole("button", { name: "Ring mig op" }).click(),
    ]);
    const body = await response.json();
    test.skip(body.ok === true, "This environment has a database — the save itself is verified in the database, see docs/overdragelse.md.");
    expect(response.status()).toBe(503);
    await expect(form.getByRole("alert")).toHaveText(/kunne ikke gemme din henvendelse/);
    await expect(page.getByText("Tak for din henvendelse")).toHaveCount(0);
    await expect(form.getByLabel("Navn")).toHaveValue(PERSON.name);
  });
});
