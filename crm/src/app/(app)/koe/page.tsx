import { requireStaff } from "@/lib/auth";
import { rpc } from "@/lib/db";
import type { Workday } from "@/lib/types";
import { QueueRow } from "@/components/LeadRows";
import { LiveRefresh } from "@/components/LiveRefresh";
import { Empty, PageHeader } from "@/components/ui";

export const metadata = { title: "Fælles kø" };
export const dynamic = "force-dynamic";

/**
 * New leads nobody has taken yet. Shows only what is needed to choose —
 * first name, segment, form, products and campaign. Phone, e-mail and the
 * customer's own words open once the lead is yours.
 */
export default async function QueuePage() {
  await requireStaff();
  const day = await rpc<Workday>("crm_workday", { p_scope: "me" });
  const now = new Date(day.now);
  return (
    <>
      <LiveRefresh seconds={20} queueCount={day.queue.length} />
      <PageHeader
        title="Fælles kø"
        sub="Nye henvendelser uden ansvarlig rådgiver, ældste først. Når du tager et lead, er det dit."
      />
      <section className="panel overflow-hidden">
        {day.queue.length ? (
          <ul className="divide-y divide-line">
            {day.queue.map((q) => (
              <QueueRow key={q.id} item={q} now={now} />
            ))}
          </ul>
        ) : (
          <Empty>Køen er tom. Nye henvendelser fra hjemmesiden dukker op her af sig selv.</Empty>
        )}
      </section>
    </>
  );
}
