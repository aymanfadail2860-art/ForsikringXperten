import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const capi = vi.hoisted(() => ({ sendMetaLead: vi.fn(async (_input: Record<string, unknown>) => "sent") }));
const repo = vi.hoisted(() => ({ createLead: vi.fn(), createCallbackLead: vi.fn() }));
vi.mock("@/services/meta/capi", async (orig) => ({ ...(await orig<object>()), sendMetaLead: capi.sendMetaLead }));
vi.mock("@/services/crm/leadRepository", () => ({
  ...repo,
  IntakeRateLimitedError: class IntakeRateLimitedError extends Error {},
}));
vi.mock("@/lib/supabase/public", () => ({ isIntakeConfigured: () => true }));
// Run "after the response" work immediately in tests.
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), after: (fn: () => unknown) => void fn() }));

import { buildMetaLeadEvent } from "@/services/meta/capi";
import { metaLeadEventId } from "@/lib/analytics/meta";

const SUBMISSION = "3f1c2a8e-1b2c-4d5e-8f90-1a2b3c4d5e6f";

describe("Meta Lead event", () => {
  it("carries the form source only — no contact details, free text or answers", () => {
    const e = buildMetaLeadEvent(
      {
        eventId: metaLeadEventId(SUBMISSION),
        formSource: "ring_op_erhverv",
        sourceUrl: "https://example.dk/erhverv?utm_source=facebook&email=x@y.dk",
        fbp: "fb.1.1700000000000.123",
        fbc: "fb.1.1700000000000.IwTEST",
        clientIp: "10.0.0.1",
        userAgent: "test-agent",
      },
      1_800_000_000_000,
    );
    expect(e.event_name).toBe("Lead");
    expect(e.event_id).toBe(`lead.${SUBMISSION}`);
    expect(e.custom_data).toEqual({ content_name: "ring_op_erhverv" });
    expect(e.event_source_url).toBe("https://example.dk/erhverv");
    expect(Object.keys(e.user_data).sort()).toEqual(["client_ip_address", "client_user_agent", "fbc", "fbp"]);
    const text = JSON.stringify(e);
    for (const forbidden of ["@", "email", "phone", "ph", "em", "fn", "ln", "comment", "message"]) {
      expect(Object.keys(e.user_data)).not.toContain(forbidden);
    }
    expect(text).not.toContain("x@y.dk");
  });

  it("browser and server use the same event id for one submission", () => {
    expect(metaLeadEventId(SUBMISSION)).toBe(buildMetaLeadEvent({ eventId: metaLeadEventId(SUBMISSION), formSource: "beregner" }).event_id);
  });
});

describe("POST /api/leads → Conversions API", () => {
  const body = (meta?: object) => ({
    form: "callback",
    formSource: "ring_op_privat",
    leadType: "privat",
    name: "Testa Testesen",
    phone: "12345678",
    email: "test@example.com",
    consent: true,
    submissionId: SUBMISSION,
    ...(meta ? { meta } : {}),
  });
  let ip = 0;
  const post = async (b: unknown) => {
    const { POST } = await import("@/app/api/leads/route");
    ip += 1;
    return POST(
      new Request("http://localhost/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": `10.1.0.${ip}`, "user-agent": "ua" },
        body: JSON.stringify(b),
      }),
    );
  };
  const meta = { eventId: `lead.${SUBMISSION}`, consent: true, sourceUrl: "https://example.dk/privat" };

  beforeEach(() => {
    vi.clearAllMocks();
    repo.createCallbackLead.mockResolvedValue({ leadId: "lead-1" });
  });

  it("sends Lead once the lead is stored, with the browser's event id", async () => {
    const res = await post(body(meta));
    expect(res.status).toBe(200);
    expect(capi.sendMetaLead).toHaveBeenCalledTimes(1);
    expect(capi.sendMetaLead.mock.calls[0]![0]).toMatchObject({ eventId: `lead.${SUBMISSION}`, formSource: "ring_op_privat" });
  });

  it("sends nothing without marketing consent", async () => {
    await post(body());
    expect(capi.sendMetaLead).not.toHaveBeenCalled();
  });

  it("sends nothing for a repeated submission", async () => {
    repo.createCallbackLead.mockResolvedValue({ leadId: "lead-1", duplicate: true });
    await post(body(meta));
    expect(capi.sendMetaLead).not.toHaveBeenCalled();
  });

  it("sends nothing when the save fails — and the visitor gets an error, not ok", async () => {
    repo.createCallbackLead.mockRejectedValue(new Error("db down"));
    const res = await post(body(meta));
    expect(res.status).toBe(500);
    expect(capi.sendMetaLead).not.toHaveBeenCalled();
  });

  it("rejects a malformed Meta context instead of passing it on", async () => {
    const res = await post(body({ ...meta, eventId: "lead.<script>" }));
    expect(res.status).toBe(422);
  });
});

describe("POST /api/leads → campaign only with marketing consent", () => {
  const attribution = {
    utm_source: "facebook",
    utm_medium: "paid_social",
    utm_campaign: "erhverv-test",
    fbclid: "IwTEST",
    referrer: "https://l.facebook.com/",
    landing_page: "/erhverv",
  };
  const body = (meta?: object) => ({
    form: "callback",
    formSource: "ring_op_erhverv",
    leadType: "erhverv",
    name: "Testa Testesen",
    phone: "12345678",
    email: "test@example.com",
    company: "Test ApS",
    consent: true,
    submissionId: SUBMISSION,
    attribution,
    ...(meta ? { meta } : {}),
  });
  const post = async (b: unknown) => {
    const { POST } = await import("@/app/api/leads/route");
    return POST(
      new Request("http://localhost/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": `10.2.0.${Math.floor(Math.random() * 250)}` },
        body: JSON.stringify(b),
      }),
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    repo.createCallbackLead.mockResolvedValue({ leadId: "lead-1" });
  });

  it("without marketing consent the lead is stored, campaign unknown, landing page kept", async () => {
    const res = await post(body());
    expect(res.status).toBe(200);
    const stored = repo.createCallbackLead.mock.calls[0]![0].lead;
    expect(stored.phone).toBe("12345678");
    expect(stored.leadType).toBe("erhverv");
    expect(stored.formSource).toBe("ring_op_erhverv");
    expect(stored.attribution.landing_page).toBe("/erhverv");
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "fbclid", "referrer"]) {
      expect(stored.attribution[k]).toBeUndefined();
    }
    expect(capi.sendMetaLead).not.toHaveBeenCalled();
  });

  it("with marketing consent the campaign is kept", async () => {
    await post(body({ eventId: `lead.${SUBMISSION}`, consent: true }));
    const stored = repo.createCallbackLead.mock.calls[0]![0].lead;
    expect(stored.attribution).toMatchObject({ utm_campaign: "erhverv-test", fbclid: "IwTEST" });
  });
});
