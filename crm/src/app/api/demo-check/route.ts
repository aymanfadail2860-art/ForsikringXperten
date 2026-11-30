import { NextResponse } from "next/server";
import { dataMode } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Demo self-test (demo deployments only; 404 everywhere else).
 *
 * Boots the in-memory demo database and runs the advisor flow on a
 * throw-away action log — take a lead from the queue, register a call with a
 * note and a follow-up, mark it won — then reads the result back. Uses only
 * fictitious data and stores nothing.
 */
export async function GET() {
  if (dataMode() !== "demo") return new NextResponse(null, { status: 404 });
  const { demoCall } = await import("@/lib/demo/engine");
  const { DEMO_STAFF } = await import("@/lib/demo/seed");
  const me = DEMO_STAFF.mette.id;
  const t0 = Date.now();
  const checks: Record<string, boolean> = {};
  try {
    const day = (await demoCall(me, "crm_workday", { p_scope: "me" }, [])) as { queue: { id: string; first_name: string }[] };
    const ali = day.queue.find((q) => q.first_name === "Ali");
    checks.queue_has_fictitious_leads = day.queue.length >= 3 && Boolean(ali);
    const followUp = new Date(Date.now() + 26 * 3600 * 1000).toISOString();
    const log = [
      { f: "crm_claim_lead", a: { p_lead: ali!.id }, u: me, t: Date.now() - 3000 },
      {
        f: "crm_register",
        a: {
          p_lead: ali!.id, p_kind: "call_reached", p_note: "Selvtest: note", p_follow_up_at: followUp,
          p_next_action: "Selvtest: ring igen", p_clear_follow_up: false, p_details: {},
        },
        u: me,
        t: Date.now() - 2000,
      },
      {
        f: "crm_register",
        a: {
          p_lead: ali!.id, p_kind: "won", p_note: null, p_follow_up_at: null, p_next_action: null,
          p_clear_follow_up: false, p_details: { premium_dkk: "14200", commission_dkk: "2130" },
        },
        u: me,
        t: Date.now() - 1000,
      },
    ];
    const detail = (await demoCall(me, "crm_lead_detail", { p_lead: ali!.id }, log)) as {
      lead: { status: string; assigned_to: string; won_premium_dkk: number };
      notes: { body: string }[];
    };
    checks.claimed_by_visitor = detail.lead.assigned_to === me;
    checks.note_saved = detail.notes.some((n) => n.body === "Selvtest: note");
    checks.won_with_premium = detail.lead.status === "won" && Number(detail.lead.won_premium_dkk) === 14200;
    const fresh = (await demoCall(me, "crm_workday", { p_scope: "me" }, [])) as { queue: { id: string }[] };
    checks.other_visitors_unaffected = fresh.queue.some((q) => q.id === ali!.id);
    const ok = Object.values(checks).every(Boolean);
    return NextResponse.json({ ok, checks, ms: Date.now() - t0 }, { status: ok ? 200 : 500 });
  } catch (e) {
    return NextResponse.json({ ok: false, checks, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
