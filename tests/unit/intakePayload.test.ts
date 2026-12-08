import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/public", () => ({ getIntakeClient: () => ({}), isIntakeConfigured: () => true }));

import { buildCallbackPayload, buildFunnelPayload } from "@/services/crm/leadRepository";
import { callbackLeadSchema, leadSchema } from "@/lib/validation/lead";

/**
 * What the website sends to the database function `submit_lead`.
 *
 * The site must only be able to hand over what the customer typed. These
 * tests pin the payload to customer-facing fields: nothing that decides who
 * owns a lead, what stage it is in or what staff wrote about it.
 */

const INTERNAL_FIELDS = [
  "status",
  "assigned_to",
  "next_follow_up_at",
  "next_action",
  "won_premium_dkk",
  "won_commission_dkk",
  "lost_reason",
  "is_demo",
  "role",
  "notes",
];

const meta = { ipPrefix: "10.0.0.0", userAgent: "vitest" };

const callback = callbackLeadSchema.parse({
  form: "callback",
  formSource: "beregner",
  leadType: "erhverv",
  name: "Testa Maria Testesen",
  phone: "+45 12 34 56 78",
  email: "Test@Example.com",
  company: "Test ApS",
  consent: true,
  calculator: {
    products: ["ansvar", "flaade"],
    prices: [
      { product: "ansvar", amount: 900, period: "md" },
      { product: "flaade", amount: 24000, period: "aar" },
    ],
    totalYearly: 34800,
    scenarioPct: 10,
    employees: 8,
    provider: "Tryg",
  },
  submissionId: "3f1c2a8e-1b2c-4d5e-8f90-1a2b3c4d5e6f",
  attribution: { utm_source: "facebook", utm_campaign: "erhverv-nov", fbclid: "fb.1" },
});

describe("intake payload", () => {
  it("carries form source, segment, submission id and campaign", () => {
    const p = buildCallbackPayload(callback, meta);
    expect(p.form_source).toBe("beregner");
    expect(p.lead_type).toBe("erhverv");
    expect(p.submission_id).toBe("3f1c2a8e-1b2c-4d5e-8f90-1a2b3c4d5e6f");
    expect(p.attribution).toMatchObject({ utm_source: "facebook", utm_campaign: "erhverv-nov", fbclid: "fb.1" });
    expect(p.phone).toBe("12345678");
    expect(p.email).toBe("test@example.com");
    expect(p.first_name).toBe("Testa");
    expect(p.last_name).toBe("Maria Testesen");
    expect(p.company_name).toBe("Test ApS");
  });

  it("stores the pristjek's own numbers – the customer's prices, never an invented estimate", () => {
    const p = buildCallbackPayload(callback, meta);
    expect(p.calculator_estimate).toBeNull();
    expect(p.form_answers).toMatchObject({
      calculator_products: ["Erhvervsansvar", "Firmabiler"],
      calculator_total_yearly_dkk: 34800,
      calculator_unknown_price: false,
    });
    expect(String((p.form_answers as Record<string, unknown>).calculator_scenario)).toContain("3.480 kr.");
  });

  it("never contains internal CRM fields", () => {
    const funnel = leadSchema.parse({
      leadType: "privat",
      selectedProducts: ["bilforsikring"],
      primaryGoal: "begge",
      firstName: "Testa",
      lastName: "Testesen",
      phone: "12345678",
      email: "test@example.com",
      preferredContact: "ring",
      consent: true,
    });
    for (const payload of [buildCallbackPayload(callback, meta), buildFunnelPayload(funnel, meta)]) {
      for (const field of INTERNAL_FIELDS) expect(payload).not.toHaveProperty(field);
    }
  });

  it("gives every forsikringstjek send a submission id", () => {
    const funnel = leadSchema.parse({
      leadType: "privat",
      selectedProducts: ["bilforsikring"],
      primaryGoal: "begge",
      firstName: "Testa",
      lastName: "Testesen",
      phone: "12345678",
      email: "test@example.com",
      preferredContact: "ring",
      consent: true,
    });
    expect(buildFunnelPayload(funnel, meta).submission_id).toMatch(/^[0-9a-f-]{36}$/);
    expect(buildFunnelPayload(funnel, meta).form_source).toBe("forsikringstjek");
  });
});
