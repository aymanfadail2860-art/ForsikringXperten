import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { rpc } from "@/lib/db";
import type { ReportRow, StaffRow } from "@/lib/types";
import { CHANNELS, FORM_SOURCES, SEGMENTS, campaignLabel, channelLabel, formSourceLabel, segmentLabel } from "@/lib/labels";
import { addDays, dkDateString, dkToUtc, fmtDkk, fmtDuration } from "@/lib/time";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Rapport" };
export const dynamic = "force-dynamic";

type Basis = "created" | "activity";

const STEPS: { key: keyof ReportRow; label: string }[] = [
  { key: "leads", label: "Leads" },
  { key: "attempted", label: "Kontakt forsøgt" },
  { key: "contacted", label: "Kontaktet" },
  { key: "meetings_held", label: "Møde afholdt" },
  { key: "proposals", label: "Tilbud sendt" },
  { key: "won", label: "Vundet" },
];

/**
 * From campaign to customer, counted in unique leads: a lead counts once per
 * step however many calls or meetings it took. Built on the milestones the
 * advisors register; nothing is estimated.
 */
export default async function ReportPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const today = dkDateString(new Date());
  const monthStart = `${today.slice(0, 8)}01`;
  const from = /^\d{4}-\d{2}-\d{2}$/.test(sp.fra ?? "") ? sp.fra! : monthStart;
  const to = /^\d{4}-\d{2}-\d{2}$/.test(sp.til ?? "") ? sp.til! : today;
  const basis: Basis = sp.grundlag === "activity" ? "activity" : "created";
  const includeDemo = sp.demo === "1";

  const args = {
    p_from: dkToUtc(from, "00:00")!.toISOString(),
    p_to: dkToUtc(addDays(to, 1), "00:00")!.toISOString(),
    p_basis: basis,
    p_segment: sp.segment || null,
    p_form_source: sp.form_source || null,
    p_channel: sp.channel || null,
    p_campaign: sp.campaign || null,
    p_advisor: sp.advisor || null,
    p_include_demo: includeDemo,
  };
  const [report, campaignsReport, staff] = await Promise.all([
    rpc<{ rows: ReportRow[] }>("crm_report", args),
    // Campaign options: every campaign seen in the period, regardless of the
    // campaign filter itself.
    rpc<{ rows: ReportRow[] }>("crm_report", { ...args, p_campaign: null }),
    rpc<StaffRow[]>("crm_staff_list"),
  ]);
  const rows = report.rows.map(num);
  const total = rows.find((r) => r.dim === "total") ?? emptyRow();
  const by = (dim: ReportRow["dim"]) => rows.filter((r) => r.dim === dim);
  const campaigns = campaignsReport.rows.filter((r) => r.dim === "campaign").map((r) => r.key);
  const staffName = new Map(staff.map((s) => [s.id, s.full_name ?? s.email]));
  const pct = (n: number) => (total.leads ? `${Math.round((n / total.leads) * 100)} %` : "–");

  return (
    <>
      <PageHeader
        title="Rapport"
        sub="Fra kampagne til kunde. Hvert lead tælles én gang pr. trin, uanset hvor mange opkald eller møder det krævede."
      />

      <form method="get" className="panel mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label" htmlFor="fra">Fra</label>
          <input id="fra" name="fra" type="date" defaultValue={from} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="til">Til og med</label>
          <input id="til" name="til" type="date" defaultValue={to} className="field" />
        </div>
        <div className="sm:col-span-2">
          <span className="label">Perioden følger</span>
          <div className="flex flex-wrap gap-2">
            <label className="chip relative">
              <input type="radio" name="grundlag" value="created" defaultChecked={basis === "created"} />
              Leadets oprettelsesdato
            </label>
            <label className="chip relative">
              <input type="radio" name="grundlag" value="activity" defaultChecked={basis === "activity"} />
              Aktivitetens dato
            </label>
          </div>
        </div>
        <Select name="segment" label="Privat/erhverv" value={sp.segment} options={SEGMENTS.map((s) => [s.value, s.label])} />
        <Select
          name="form_source"
          label="Formular"
          value={sp.form_source}
          options={[...FORM_SOURCES.map((f) => [f.value, f.label] as [string, string]), ["__unknown__", "Ukendt"]]}
        />
        <Select name="channel" label="Kanal" value={sp.channel} options={CHANNELS.map((c) => [c.value, c.label])} />
        <Select
          name="campaign"
          label="Kampagne"
          value={sp.campaign}
          options={[...new Set([...campaigns, ...(sp.campaign ? [sp.campaign] : [])])].map((c) => [c, campaignLabel(c)] as [string, string])}
        />
        <Select
          name="advisor"
          label="Rådgiver"
          value={sp.advisor}
          options={staff.filter((s) => s.role !== "viewer").map((s) => [s.id, s.full_name ?? s.email] as [string, string])}
        />
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold text-ink-700">
          <input type="checkbox" name="demo" value="1" defaultChecked={includeDemo} className="size-4" />
          Medtag demodata
        </label>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
          <button className="btn btn-navy">Vis rapport</button>
          <Link href="/rapport" className="btn btn-quiet">Nulstil</Link>
        </div>
      </form>

      <p className="mb-4 rounded-lg bg-surface px-4 py-3 text-sm text-ink-700 ring-1 ring-line">
        {basis === "created" ? (
          <>
            <strong>Oprettelsesdato:</strong> leads modtaget i perioden, og hvor langt hvert af dem er nået i dag.
            Konverteringen er andelen af periodens leads.
          </>
        ) : (
          <>
            <strong>Aktivitetens dato:</strong> hvor mange leads der nåede hvert trin i perioden, uanset hvornår de kom
            ind. Tallene kan ikke læses som konvertering.
          </>
        )}
        {includeDemo ? " Demodata er medtaget." : " Demodata er ikke medtaget."} Pris pr. lead eller kunde vises ikke: det
        kræver den faktiske annonceudgift, som ikke er registreret i CRM&apos;et.
      </p>

      <section className="panel mb-5 overflow-x-auto" aria-labelledby="h-funnel">
        <h2 id="h-funnel" className="border-b border-line px-4 py-3 font-bold">Tragt</h2>
        <table className="w-full text-sm tnum">
          <thead className="text-left text-ink-500">
            <tr>
              <th className="px-4 py-2 font-semibold">Trin</th>
              <th className="px-4 py-2 text-right font-semibold">Unikke leads</th>
              {basis === "created" ? <th className="px-4 py-2 text-right font-semibold">Af periodens leads</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {STEPS.map((s) => (
              <tr key={s.key}>
                <td className="px-4 py-2.5 font-semibold">{s.label}</td>
                <td className="px-4 py-2.5 text-right text-base font-bold">{total[s.key] as number}</td>
                {basis === "created" ? <td className="px-4 py-2.5 text-right">{s.key === "leads" ? "" : pct(total[s.key] as number)}</td> : null}
              </tr>
            ))}
            <tr>
              <td className="px-4 py-2.5 font-semibold">Tabt</td>
              <td className="px-4 py-2.5 text-right">{total.lost}</td>
              {basis === "created" ? <td className="px-4 py-2.5 text-right">{pct(total.lost)}</td> : null}
            </tr>
          </tbody>
        </table>
        <dl className="grid gap-4 border-t border-line px-4 py-4 text-sm sm:grid-cols-4">
          <Kpi label="Tid til første kontaktforsøg (median)" value={fmtDuration(total.median_minutes_to_attempt)} />
          <Kpi label="Tid til første kontaktforsøg (gns.)" value={fmtDuration(total.avg_minutes_to_attempt)} />
          <Kpi label="Årspræmie, vundne" value={fmtDkk(total.premium_dkk, true)} />
          <Kpi label="Provision, vundne" value={fmtDkk(total.commission_dkk, true)} />
        </dl>
      </section>

      <div className="grid gap-5 2xl:grid-cols-2">
        <Breakdown title="Kampagner" rows={by("campaign")} label={campaignLabel} />
        <Breakdown title="Kanal" rows={by("channel")} label={channelLabel} />
        <Breakdown title="Formular" rows={by("form_source")} label={(k) => formSourceLabel(k, true)} />
        <Breakdown title="Privat/erhverv" rows={by("segment")} label={segmentLabel} />
        <Breakdown
          title="Rådgiver"
          rows={by("advisor")}
          label={(k) => (k === "__unassigned__" ? "Ikke tildelt" : (staffName.get(k) ?? "Tidligere medarbejder"))}
        />
      </div>
    </>
  );
}

function num(r: ReportRow): ReportRow {
  return {
    ...r,
    premium_dkk: Number(r.premium_dkk ?? 0),
    commission_dkk: Number(r.commission_dkk ?? 0),
    median_minutes_to_attempt: r.median_minutes_to_attempt == null ? null : Number(r.median_minutes_to_attempt),
    avg_minutes_to_attempt: r.avg_minutes_to_attempt == null ? null : Number(r.avg_minutes_to_attempt),
  };
}

function emptyRow(): ReportRow {
  return {
    dim: "total", key: "all", leads: 0, attempted: 0, contacted: 0, meetings_held: 0, proposals: 0, won: 0, lost: 0,
    premium_dkk: 0, commission_dkk: 0, median_minutes_to_attempt: null, avg_minutes_to_attempt: null,
  };
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ink-500">{label}</dt>
      <dd className="mt-0.5 text-lg font-bold tnum">{value}</dd>
    </div>
  );
}

function Breakdown({ title, rows, label }: { title: string; rows: ReportRow[]; label: (k: string) => string }) {
  return (
    <section className="panel overflow-x-auto">
      <h2 className="border-b border-line px-4 py-3 font-bold">{title}</h2>
      {rows.length ? (
        <table className="w-full text-sm tnum">
          <thead className="text-left text-ink-500">
            <tr>
              <th className="px-4 py-2 font-semibold"> </th>
              <th className="px-2 py-2 text-right font-semibold">Leads</th>
              <th className="px-2 py-2 text-right font-semibold">Kontaktet</th>
              <th className="px-2 py-2 text-right font-semibold">Møde</th>
              <th className="px-2 py-2 text-right font-semibold">Tilbud</th>
              <th className="px-4 py-2 text-right font-semibold">Vundet</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.key}>
                <td className={`max-w-[14rem] truncate px-4 py-2 font-semibold ${r.key.startsWith("__") || r.key === "unknown" ? "text-ink-500" : ""}`}>
                  {label(r.key)}
                </td>
                <td className="px-2 py-2 text-right">{r.leads}</td>
                <td className="px-2 py-2 text-right">{r.contacted}</td>
                <td className="px-2 py-2 text-right">{r.meetings_held}</td>
                <td className="px-2 py-2 text-right">{r.proposals}</td>
                <td className="px-4 py-2 text-right font-bold">{r.won}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="px-4 py-4 text-ink-500">Ingen data i perioden.</p>
      )}
    </section>
  );
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value ?? ""} className="field">
        <option value="">Alle</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  );
}
