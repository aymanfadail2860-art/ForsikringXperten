import { beforeEach, describe, expect, it, vi } from "vitest";
import { callbackLeadSchema, leadSchema, splitName } from "@/lib/validation/lead";
import { scoreCallbackLead } from "@/lib/scoring/leadScore";
import { siteConfig, showFreeWording, reviewIsDocumentedFree } from "@/config/site";

/**
 * The short "Bliv ringet op" forms (front page, /privat, /erhverv, the savings
 * calculator) go through the same intake as the forsikringstjek. These tests
 * hold the rules that decide what is stored, and the API's promise: `ok: true`
 * only once the lead exists, and never two leads for one send.
 */

const valid = {
  form: "callback" as const,
  formSource: "ring_op_privat" as const,
  leadType: "privat" as const,
  name: "Testa Testesen",
  phone: "+45 12 34 56 78",
  email: "test@example.com",
  consent: true as const,
  submissionId: "3f1c2a8e-1b2c-4d5e-8f90-1a2b3c4d5e6f",
};

describe("callback lead validation", () => {
  it("accepts the short form and normalises the phone number", () => {
    const r = callbackLeadSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.success && r.data.phone).toBe("12345678");
  });

  it("requires consent, a submission id and a known form", () => {
    expect(callbackLeadSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(callbackLeadSchema.safeParse({ ...valid, submissionId: undefined }).success).toBe(false);
    expect(callbackLeadSchema.safeParse({ ...valid, formSource: "anywhere" }).success).toBe(false);
  });

  it("rejects what the funnel rejects: short names, bad phones, bad e-mails", () => {
    expect(callbackLeadSchema.safeParse({ ...valid, name: "A" }).success).toBe(false);
    expect(callbackLeadSchema.safeParse({ ...valid, phone: "1234" }).success).toBe(false);
    expect(callbackLeadSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });

  it("the funnel accepts an optional submission id", () => {
    const funnel = {
      leadType: "privat",
      selectedProducts: ["bilforsikring"],
      primaryGoal: "begge",
      firstName: "Testa",
      lastName: "Testesen",
      phone: "12345678",
      email: "test@example.com",
      preferredContact: "ring",
      consent: true,
      submissionId: valid.submissionId,
    };
    const r = leadSchema.safeParse(funnel);
    expect(r.success && r.data.submissionId).toBe(valid.submissionId);
  });

  it("splits the single name field for the CRM", () => {
    expect(splitName("Testa Maria Testesen")).toEqual({ firstName: "Testa", lastName: "Maria Testesen" });
    expect(splitName("Testa")).toEqual({ firstName: "Testa", lastName: "" });
  });

  it("scores a business call-back above a private one", () => {
    const p = scoreCallbackLead(callbackLeadSchema.parse(valid));
    const b = scoreCallbackLead(
      callbackLeadSchema.parse({ ...valid, formSource: "ring_op_erhverv", leadType: "erhverv", company: "Test ApS" }),
    );
    expect(b.score).toBeGreaterThan(p.score);
    // The front-page form asks for the segment, so it scores like the others.
    const f = scoreCallbackLead(
      callbackLeadSchema.parse({ ...valid, formSource: "ring_op_forside", leadType: "erhverv" }),
    );
    expect(f.factors.some((x) => x.key === "segment_business")).toBe(true);
  });
});

describe("'gratis': shown for review, not confirmed", () => {
  it("keeps the business status pending while the preview shows the original wording", () => {
    expect(siteConfig.businessModel.reviewIsFree.verified).toBe(false);
    expect(reviewIsDocumentedFree).toBe(false);
    expect(siteConfig.contentReview.showFreeWording).toBe(true);
    expect(showFreeWording).toBe(true);
  });
});

// --- The API route ---------------------------------------------------------

const repo = vi.hoisted(() => ({
  createLead: vi.fn(),
  createCallbackLead: vi.fn(),
}));
const notify = vi.hoisted(() => ({ queueNotification: vi.fn() }));
const db = vi.hoisted(() => ({ configured: true }));

vi.mock("@/services/crm/leadRepository", () => repo);
vi.mock("@/services/notifications", () => notify);
vi.mock("@/lib/supabase/admin", () => ({ isSupabaseAdminConfigured: () => db.configured }));

let ipCounter = 0;
async function post(body: unknown) {
  const { POST } = await import("@/app/api/leads/route");
  // A fresh address per call keeps the rate limiter out of the way.
  ipCounter += 1;
  return POST(
    new Request("http://localhost/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${ipCounter}` },
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/leads with the call-back form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.configured = true;
  });

  it("answers ok only after the lead is stored, with its form and segment", async () => {
    repo.createCallbackLead.mockResolvedValue({ leadId: "lead-1", score: 34, temperature: "low" });
    const res = await post({ ...valid, formSource: "ring_op_erhverv", leadType: "erhverv", company: "Test ApS" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, leadId: "lead-1" });
    const stored = repo.createCallbackLead.mock.calls[0]![0].lead;
    expect(stored.formSource).toBe("ring_op_erhverv");
    expect(stored.leadType).toBe("erhverv");
    expect(repo.createLead).not.toHaveBeenCalled();
    expect(notify.queueNotification).toHaveBeenCalledTimes(2);
  });

  it("a repeated submission id confirms the existing lead and notifies no one again", async () => {
    repo.createCallbackLead.mockResolvedValue({ leadId: "lead-1", score: 34, temperature: "low", duplicate: true });
    const res = await post(valid);
    expect(await res.json()).toEqual({ ok: true, leadId: "lead-1" });
    expect(notify.queueNotification).not.toHaveBeenCalled();
  });

  it("without a database it says so and stores nothing", async () => {
    db.configured = false;
    const res = await post(valid);
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error).toMatch(/kunne ikke gemme/i);
    expect(repo.createCallbackLead).not.toHaveBeenCalled();
  });

  it("a failing save is an error, never an ok", async () => {
    repo.createCallbackLead.mockRejectedValue(new Error("db down"));
    const res = await post(valid);
    expect(res.status).toBe(500);
    expect((await res.json()).ok).toBe(false);
  });

  it("invalid fields come back per field", async () => {
    const res = await post({ ...valid, phone: "12" });
    expect(res.status).toBe(422);
    expect((await res.json()).fields.phone).toBeTruthy();
  });

  it("the forsikringstjek still goes to createLead", async () => {
    repo.createLead.mockResolvedValue({ leadId: "lead-2", score: 50, temperature: "medium" });
    const res = await post({
      leadType: "privat",
      selectedProducts: ["bilforsikring"],
      primaryGoal: "begge",
      firstName: "Testa",
      lastName: "Testesen",
      phone: "12345678",
      email: "test@example.com",
      preferredContact: "ring",
      consent: true,
      submissionId: valid.submissionId,
    });
    expect(res.status).toBe(200);
    expect(repo.createLead).toHaveBeenCalledTimes(1);
    expect(repo.createCallbackLead).not.toHaveBeenCalled();
  });
});
