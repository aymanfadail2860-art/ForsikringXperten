import { describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({}), headers: async () => ({ get: () => null }) }));

import { MIGRATIONS } from "@/lib/demo/migrations.generated";
import { decodeLog, encodeLog } from "@/lib/demo/session";
import { DEMO_STAFF } from "@/lib/demo/seed";

describe("demo", () => {
  it("runs exactly the migrations in supabase/migrations", () => {
    const dir = path.resolve(__dirname, "../../../supabase/migrations");
    const files = readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
    expect(MIGRATIONS.map((m) => m.name)).toEqual(files);
    for (const m of MIGRATIONS) expect(m.sql).toBe(readFileSync(path.join(dir, m.name), "utf8"));
  });

  it("keeps a visitor's changes in a compact, tamper-tolerant log", () => {
    const log = Array.from({ length: 40 }, (_, i) => ({
      f: "crm_register",
      a: { p_lead: "x", p_kind: "note", p_note: `Note nummer ${i} om kunden` },
      u: DEMO_STAFF.mette.id,
      t: 1796000000000 + i,
    }));
    const parts = encodeLog(log);
    expect(parts.join("").length).toBeLessThan(3500 * 2);
    expect(decodeLog(parts)).toEqual(log);
    // Garbage or foreign users are ignored rather than trusted.
    expect(decodeLog(["not-a-log"])).toEqual([]);
    expect(decodeLog(encodeLog([{ f: "crm_register", a: {}, u: "someone-else", t: 1 }]))).toEqual([]);
  });
});
