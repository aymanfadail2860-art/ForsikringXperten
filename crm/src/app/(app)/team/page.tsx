import { requireAdmin } from "@/lib/auth";
import { rpc } from "@/lib/db";
import type { StaffRow } from "@/lib/types";
import { fmtDate } from "@/lib/time";
import { DemoTag, PageHeader } from "@/components/ui";
import { InviteForm, PasswordLinkButton, StaffControls } from "@/components/TeamForms";

export const metadata = { title: "Team" };
export const dynamic = "force-dynamic";

/**
 * Staff access. Access is by invitation only: a plain sign-up never reaches
 * the CRM, because the role lives in admin_users and only an administrator
 * can grant it. Deactivation takes effect on the person's next click.
 */
export default async function TeamPage() {
  const me = await requireAdmin();
  const staff = await rpc<StaffRow[]>("crm_staff_list");

  return (
    <>
      <PageHeader title="Team" sub="Inviter rådgivere, skift roller og luk adgang." />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="panel overflow-hidden" aria-labelledby="h-staff">
          <h2 id="h-staff" className="border-b border-line px-4 py-3 font-bold">Medarbejdere</h2>
          <ul className="divide-y divide-line">
            {staff.map((s) => (
              <li key={s.id} className={`px-4 py-3.5 ${s.is_active ? "" : "bg-ink-50"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {s.full_name ?? s.email} {s.id === me.id ? <span className="text-sm font-medium text-ink-500">(dig)</span> : null}{" "}
                      {s.is_demo ? <DemoTag /> : null}
                    </p>
                    <p className="truncate text-sm text-ink-500">{s.email}</p>
                    <p className="text-sm text-ink-500">
                      {s.role === "admin" ? "Administrator" : s.role === "advisor" ? "Rådgiver" : "Læseadgang (gammel rolle)"}
                      {" · "}
                      {s.is_active ? (s.invited_at ? `inviteret ${fmtDate(s.invited_at)}` : "aktiv") : `deaktiveret ${fmtDate(s.deactivated_at)}`}
                    </p>
                  </div>
                  {s.id !== me.id ? (
                    <div className="flex flex-col items-end gap-2">
                      <StaffControls userId={s.id} role={s.role} active={s.is_active} />
                      {s.is_active ? <PasswordLinkButton email={s.email} /> : null}
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-4 sm:p-5" aria-labelledby="h-invite">
          <h2 id="h-invite" className="mb-1 text-lg font-bold">Inviter en kollega</h2>
          <p className="mb-4 text-sm text-ink-600">
            Du får et link, som du sender til personen. Linket virker én gang; personen vælger selv sin adgangskode.
          </p>
          <InviteForm />
        </section>
      </div>
    </>
  );
}
