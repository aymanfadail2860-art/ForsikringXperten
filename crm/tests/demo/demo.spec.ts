import { expect, test, type Page } from "@playwright/test";

/**
 * The demo as a phone user meets it: a fresh, private browser, one tap on
 * "Åbn demo", then a full piece of advisor work. Each test starts with a new
 * browser context, i.e. a private window without any session.
 */

const shots = process.env.DEMO_SHOTS;
const shot = (p: Page, name: string) => (shots ? p.screenshot({ path: `${shots}/${name}.png`, fullPage: true }) : null);

test("a fresh browser lands on the demo page, never on real data or a login", async ({ page }) => {
  for (const path of ["/", "/leads", "/koe", "/login", "/team", "/rapport"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/demo$/);
  }
  await expect(page.getByText("Demotilstand")).toBeVisible();
  await expect(page.getByRole("button", { name: "Åbn demo" })).toBeVisible();
  await shot(page, "01-demo-start");
});

test("take a lead, add a note, plan a call, win — and it survives a reload", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Åbn demo" }).click();
  await expect(page.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();
  await expect(page.getByText(/^Demotilstand/)).toBeVisible();
  await shot(page, "02-demo-arbejdsdag");

  // Take Ali from the shared queue.
  await page.getByRole("link", { name: "Kø", exact: true }).click();
  const ali = page.locator("li", { hasText: "Hassans Bageri" });
  await expect(ali).toContainText("Erhverv");
  await ali.getByRole("button", { name: "Tag lead" }).click();
  await expect(page.getByRole("heading", { name: "Ali Hassan" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ring 52 10 20 30/ })).toBeVisible();

  // A note and a call on the next weekday at 10.
  const reg = page.locator("section", { has: page.getByRole("heading", { name: "Registrér" }) });
  await reg.getByText("Talt med kunden").click();
  await reg.getByRole("textbox", { name: "Note" }).fill("Har fået ny ovn. Vil have tilbud på driftstab.");
  await reg.locator("label.chip").filter({ hasText: /^I morgen/ }).click();
  await reg.locator("label.chip", { hasText: "10.00" }).click();
  await reg.getByLabel("Næste handling").fill("Ring med tilbud på driftstab");
  await reg.getByRole("button", { name: "Gem registrering" }).click();
  await expect(page.locator("#h-next").locator("..")).toContainText("i morgen kl. 10.00");
  await shot(page, "03-demo-lead-opfoelgning");

  // Reload: still there.
  await page.reload();
  await expect(page.locator("#h-next").locator("..")).toContainText("i morgen kl. 10.00");
  await expect(page.locator("#h-log + ol")).toContainText("Har fået ny ovn");

  // Proposal sent, then won.
  await reg.getByText("Tilbud sendt").click();
  await reg.getByRole("button", { name: "Gem registrering" }).click();
  await expect(page.getByText("Tilbud sendt", { exact: true }).first()).toBeVisible();
  await page.getByText("Vundet – kunden er blevet kunde").click();
  await page.getByLabel("Faktisk årspræmie (kr.)").fill("14.200");
  await page.getByLabel("Provision (kr.), hvis kendt").fill("2.130");
  await page.getByRole("button", { name: "Registrér som vundet" }).click();
  await expect(page.getByText(/årspræmie 14\.200,00\s?kr\./)).toBeVisible();

  await page.reload();
  await expect(page.getByText(/årspræmie 14\.200,00\s?kr\./)).toBeVisible();
  await shot(page, "04-demo-vundet");

  // The queue no longer has Ali; the overview shows him as won.
  await page.goto("/koe");
  await expect(page.locator("li", { hasText: "Hassans Bageri" })).toHaveCount(0);
});

test("another visitor never sees someone else's changes", async ({ browser }) => {
  const a = await browser.newContext();
  const pa = await a.newPage();
  await pa.goto("/demo");
  await pa.getByRole("button", { name: "Åbn demo" }).click();
  await expect(pa.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();
  await pa.goto("/koe");
  await pa.locator("li", { hasText: "Sara" }).getByRole("button", { name: "Tag lead" }).click();
  await expect(pa.getByRole("heading", { name: "Sara Ahmadi" })).toBeVisible();

  const b = await browser.newContext();
  const pb = await b.newPage();
  await pb.goto("/demo");
  await pb.getByRole("button", { name: "Åbn demo" }).click();
  await expect(pb.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();
  await pb.goto("/koe");
  await expect(pb.locator("li", { hasText: "Sara" })).toHaveCount(1);
  await a.close();
  await b.close();
});

test("reset brings the visitor back to the starting point", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Åbn demo" }).click();
  await expect(page.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();
  await page.goto("/koe");
  await page.locator("li", { hasText: "Hanne" }).getByRole("button", { name: "Tag lead" }).click();
  await expect(page.getByRole("heading", { name: "Hanne Kristensen" })).toBeVisible();
  await page.getByRole("button", { name: "Nulstil demo" }).click();
  await expect(page.getByRole("heading", { name: "Min arbejdsdag" })).toBeVisible();
  await page.goto("/koe");
  await expect(page.locator("li", { hasText: "Hanne" })).toHaveCount(1);
});
