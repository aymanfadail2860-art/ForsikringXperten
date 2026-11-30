import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { rpc } from "@/lib/db";
import type { LeadCard, StaffRow } from "@/lib/types";
import { CHANNELS, FORM_SOURCES, PIPELINE, SEGMENTS, formSourceLabel, fullName, fmtPhone } from "@/lib/labels";
import { fmtDate, fmtOverdue, fmtWhen } from "@/lib/time";
import { LiveRefresh } from "@/components/LiveRefresh";
import { DemoTag, Empty, PageHeader, SegmentTag, StatusBadge } from "@/components/ui";

export const metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

const PAGE = 50;
const KEYS = [
  "q", "segment", "advisor", "status", "form_source", "channel", "campaign",
  "created_from", "created_to", "follow_up", "closed", "include_demo", "sort",
] as const;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireStaff();
  const sp = await searchParams;
  const isAdmin = me.role === "admin";

  const filters: Record<string, unknown> = {};
  for (const k of KEYS) if (sp[k]) filters[k] = sp[k];
  if (filters.include_demo) filters.include_demo = true;
  // Advisors only ever see their own leads (the database enforces it); the
  // default view for everyone is "my customers".
  if (!filters.advisor && !isAdmin) filters.advisor = "me";
  const page = Math.max(1, Number(sp.side ?? 1) || 1);

  const [list, staff] = await Promise.all([
    rpc<{ total: number; rows: LeadCard[] }>("crm_lead_list", {
      p: { ...filters, limit: PAGE, offset: (page - 1) * PAGE },
    }),
    rpc<StaffRow[]>("crm_staff_list"),
  ]);
  const now = new Date();
  const advisors = staff.filter((s) => s.is_active && (s.role === "admin" || s.role === "advisor"));
  const hasFilters = KEYS.some((k) => sp[k]);
  const qs = (extra: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const k of KEYS) if (sp[k]) p.set(k, sp[k]!);
    for (const [k, v] of Object.entries(extra)) p.set(k, v);
    return `?${p.toString()}`;
  };

  return (
    <>
      <LiveRefresh seconds={45} />
      <PageHeader
        title={isAdmin ? "Leads" : "Mine kunder"}
        sub={
          <span className="tnum">
            {list.total} {list.total === 1 ? "lead" : "leads"}
            {sp.closed === "all" ? "" : sp.closed === "closed" ? " · afsluttede" : " · åbne"}
          </span>
        }
      />

      <form method="get" className="panel mb-5 p-4" role="search">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="q">Søg</label>
          <input
            id="q"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Søg på navn, telefon, e-mail eller virksomhed"
            className="field flex-1"
            type="search"
          />
          <button className="btn btn-navy">Søg</button>
        </div>
        <details className="mt-3" open={hasFilters && !sp.q ? true : undefined}>
          <summary className="cursor-pointer text-sm font-semibold text-ink-600">Filtre</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select name="segment" label="Privat/erhverv" value={sp.segment} options={SEGMENTS.map((s) => [s.value, s.label])} />
            {isAdmin ? (
              <Select
                name="advisor"
                label="Rådgiver"
                value={sp.advisor}
                options={[["me", "Mig selv"], ["unassigned", "Ikke tildelt"], ...advisors.map((a) => [a.id, a.full_name ?? a.email] as [string, string])]}
              />
            ) : null}
            <Select name="status" label="Status" value={sp.status} options={PIPELINE.map((s) => [s.value, s.label])} />
            <Select
              name="closed"
              label="Åbne/afsluttede"
              value={sp.closed}
              empty="Åbne"
              options={[["closed", "Afsluttede"], ["all", "Alle"]]}
            />
            <Select
              name="form_source"
              label="Formular"
              value={sp.form_source}
              options={[...FORM_SOURCES.map((f) => [f.value, f.label] as [string, string]), ["__unknown__", "Ukendt"]]}
            />
            <Select name="channel" label="Kanal" value={sp.channel} options={CHANNELS.map((c) => [c.value, c.label])} />
            <div>
              <label className="label" htmlFor="campaign">Kampagne</label>
              <input id="campaign" name="campaign" defaultValue={sp.campaign ?? ""} className="field" placeholder="utm_campaign" />
            </div>
            <Select
              name="follow_up"
              label="Næste opfølgning"
              value={sp.follow_up}
              options={[["overdue", "Forfalden"], ["today", "I dag"], ["week", "Næste 7 dage"], ["none", "Ingen planlagt"]]}
            />
            <div>
              <label className="label" htmlFor="created_from">Modtaget fra</label>
              <input id="created_from" name="created_from" type="date" defaultValue={sp.created_from ?? ""} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="created_to">Modtaget til og med</label>
              <input id="created_to" name="created_to" type="date" defaultValue={sp.created_to ?? ""} className="field" />
            </div>
            <Select
              name="sort"
              label="Sortering"
              value={sp.sort}
              empty="Nyeste først"
              options={[["oldest", "Ældste først"], ["follow_up", "Næste opfølgning"]]}
            />
            <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold text-ink-700">
              <input type="checkbox" name="include_demo" value="1" defaultChecked={Boolean(sp.include_demo)} className="size-4" />
              Vis demodata
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="btn btn-navy btn-sm">Anvend filtre</button>
            <Link href="/leads" className="btn btn-quiet btn-sm">Nulstil</Link>
          </div>
        </details>
      </form>

      <section className="panel overflow-hidden">
        {list.rows.length ? (
          <>
            <table className="hidden w-full text-left text-sm lg:table">
              <thead className="border-b border-line text-ink-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Kunde</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Næste opfølgning</th>
                  {isAdmin ? <th className="px-3 py-2.5 font-semibold">Rådgiver</th> : null}
                  <th className="px-3 py-2.5 font-semibold">Kilde</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Modtaget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.rows.map((l) => (
                  <tr key={l.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3">
                      <Link href={`/leads/${l.id}`} className="font-semibold text-ink-900 underline-offset-4 hover:underline">
                        {fullName(l)}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1.5 text-ink-500">
                        <SegmentTag segment={l.lead_type} />
                        {l.company_name ? <span className="truncate">{l.company_name}</span> : null}
                        <span className="tnum">{fmtPhone(l.phone)}</span>
                        {l.is_demo ? <DemoTag /> : null}
                      </div>
                    </td>
                    <td className="px-3 py-3"><StatusBadge status={l.status} /></td>
                    <td className="px-3 py-3 tnum">
                      <FollowUp at={l.next_follow_up_at} now={now} />
                      {l.next_action ? <p className="max-w-[16rem] truncate text-ink-500">{l.next_action}</p> : null}
                    </td>
                    {isAdmin ? (
                      <td className="px-3 py-3">{l.owner_name ?? <span className="font-semibold text-navy">Ikke tildelt</span>}</td>
                    ) : null}
                    <td className="px-3 py-3 text-ink-600">
                      {formSourceLabel(l.form_source, true)}
                      <span className="block text-ink-400">{l.utm_campaign ?? (l.channel === "unknown" ? "Ukendt kampagne" : "")}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-ink-600 tnum">{fmtDate(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-line lg:hidden">
              {list.rows.map((l) => (
                <li key={l.id}>
                  <Link href={`/leads/${l.id}`} className="block px-4 py-3.5 active:bg-ink-50">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold">{fullName(l)}</span>
                      <StatusBadge status={l.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
                      <SegmentTag segment={l.lead_type} />
                      {l.company_name ? <span>{l.company_name}</span> : null}
                      {l.is_demo ? <DemoTag /> : null}
                      {isAdmin ? <span>· {l.owner_name ?? "Ikke tildelt"}</span> : null}
                    </div>
                    <p className="mt-1 text-sm tnum"><FollowUp at={l.next_follow_up_at} now={now} /></p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Empty action={hasFilters ? { href: "/leads", label: "Nulstil filtrene" } : { href: "/koe", label: "Se den fælles kø" }}>
            {hasFilters ? "Ingen leads matcher filtrene." : "Du har ingen åbne leads endnu."}
          </Empty>
        )}
      </section>

      {list.total > PAGE ? (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Sider">
          {page > 1 ? <Link className="btn btn-quiet btn-sm" href={qs({ side: String(page - 1) })}>Forrige</Link> : <span />}
          <span className="tnum text-ink-500">Side {page} af {Math.ceil(list.total / PAGE)}</span>
          {page * PAGE < list.total ? <Link className="btn btn-quiet btn-sm" href={qs({ side: String(page + 1) })}>Næste</Link> : <span />}
        </nav>
      ) : null}
    </>
  );
}

function FollowUp({ at, now }: { at: string | null; now: Date }) {
  if (!at) return <span className="text-ink-400">Ingen</span>;
  const late = new Date(at) < now;
  return (
    <span className={late ? "font-semibold text-late" : ""}>
      {fmtWhen(at, now)}
      {late ? <span className="block text-xs">{fmtOverdue(at, now)}</span> : null}
    </span>
  );
}

function Select({
  name,
  label,
  value,
  options,
  empty = "Alle",
}: {
  name: string;
  label: string;
  value?: string;
  options: [string, string][] | readonly (readonly [string, string])[];
  empty?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value ?? ""} className="field">
        <option value="">{empty}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  );
}
