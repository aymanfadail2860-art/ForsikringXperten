import Link from "next/link";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { rpc } from "@/lib/db";
import type { LeadDetail, LeadEvent, StaffRow } from "@/lib/types";
import {
  PIPELINE,
  campaignLabel,
  channelLabel,
  contactLabel,
  employeesLabel,
  eventLabel,
  fmtPhone,
  formSourceLabel,
  fullName,
  goalLabel,
  lostReasonLabel,
  MEETING_STATUS,
  meetingTypeLabel,
  productLabel,
  segmentLabel,
  statusLabel,
} from "@/lib/labels";
import { fmtAgo, fmtDateTime, fmtDkk, fmtOverdue, fmtWhen, quickDays } from "@/lib/time";
import { ClaimButton } from "@/components/ClaimButton";
import { AssignForm, LostForm, MeetingForm, MeetingOutcome, RegisterForm, StatusForm, WonForm } from "@/components/LeadActions";
import { DemoTag, SegmentTag, StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: "Lead" };
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireStaff();
  const { id } = await params;
  const isAdmin = me.role === "admin";

  // The database returns null for a lead the caller may not see, so an id
  // guessed or copied from a colleague reveals nothing.
  const detail = z.string().uuid().safeParse(id).success
    ? await rpc<LeadDetail | null>("crm_lead_detail", { p_lead: id })
    : null;

  if (!detail) {
    return (
      <div className="panel mx-auto max-w-lg p-6 text-center">
        <h1 className="text-xl font-bold">Leadet kan ikke åbnes</h1>
        <p className="mt-2 text-ink-600">
          Det findes ikke, eller det er ikke tildelt dig. Nye leads uden rådgiver ligger i den fælles kø.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/koe" className="btn btn-navy">Gå til køen</Link>
          <Link href="/" className="btn btn-quiet">Min arbejdsdag</Link>
        </div>
      </div>
    );
  }

  const { lead } = detail;
  const now = new Date();
  const days = quickDays(now);
  const mine = lead.assigned_to === me.id;
  const canWork = mine || isAdmin;
  const closed = lead.status === "won" || lead.status === "lost";
  const staff = isAdmin ? await rpc<StaffRow[]>("crm_staff_list") : [];
  const advisors = staff
    .filter((s) => s.is_active && (s.role === "admin" || s.role === "advisor"))
    .map((s) => ({ id: s.id, name: s.full_name ?? s.email }));
  const notes = new Map(detail.notes.map((n) => [n.id, n]));
  const late = lead.next_follow_up_at && new Date(lead.next_follow_up_at) < now;

  return (
    <div className="space-y-5">
      <nav className="text-sm">
        <Link href="/leads" className="font-semibold text-ink-600 underline-offset-4 hover:underline">← Leads</Link>
      </nav>

      {/* Who and how to reach them */}
      <section className="panel p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <SegmentTag segment={lead.lead_type} />
              <StatusBadge status={lead.status} />
              {lead.is_demo ? <DemoTag /> : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight lg:text-[1.75rem]">{fullName(lead)}</h1>
            {detail.company ? (
              <p className="mt-0.5 text-ink-700">
                {detail.company.name}
                {detail.company.cvr ? <span className="tnum text-ink-500"> · CVR {detail.company.cvr}</span> : null}
              </p>
            ) : null}
            <p className="mt-2 text-sm text-ink-600">
              Ansvarlig:{" "}
              {detail.owner ? (
                <strong className="text-ink-900">{detail.owner.id === me.id ? "dig" : detail.owner.name}</strong>
              ) : (
                <strong className="text-navy">ingen endnu</strong>
              )}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto">
            <a href={`tel:+45${lead.phone}`} className="btn btn-navy tnum text-base">
              Ring {fmtPhone(lead.phone)}
            </a>
            <a href={`mailto:${lead.email}`} className="btn btn-quiet btn-sm break-all">{lead.email}</a>
            {!lead.assigned_to ? <ClaimButton leadId={lead.id} label="Tag leadet" open={false} /> : null}
          </div>
        </div>

        {/* Pipeline: where the lead is. Steps may have been skipped. */}
        <ol className="mt-5 grid grid-cols-7 gap-1" aria-label={`Status: ${statusLabel(lead.status)}`}>
          {PIPELINE.filter((p) => p.value !== "lost").map((p, i) => {
            const idx = PIPELINE.findIndex((x) => x.value === (lead.status === "lost" ? "lost" : lead.status));
            const reached = lead.status !== "lost" && i <= idx;
            const current = p.value === lead.status;
            return (
              <li key={p.value} className="min-w-0">
                <span className={`block h-1.5 rounded-full ${reached ? (p.value === "won" ? "bg-go" : "bg-navy") : "bg-ink-100"}`} />
                <span className={`mt-1 hidden truncate text-xs sm:block ${current ? "font-bold text-ink-900" : "text-ink-500"}`}>
                  {p.label}
                </span>
              </li>
            );
          })}
        </ol>
        {lead.status === "lost" ? (
          <p className="mt-2 text-sm font-semibold text-late">Tabt · {lostReasonLabel(lead.lost_reason)}</p>
        ) : null}
        {lead.status === "won" ? (
          <p className="mt-2 text-sm text-ink-700 tnum">
            Vundet {fmtDateTime(lead.won_at)} · årspræmie <strong>{fmtDkk(lead.won_premium_dkk)}</strong> · provision{" "}
            <strong>{fmtDkk(lead.won_commission_dkk)}</strong>
          </p>
        ) : null}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          {/* The agreed next step */}
          <section
            className={`panel p-4 ${late ? "border-late/40 bg-late-bg" : ""}`}
            aria-labelledby="h-next"
          >
            <h2 id="h-next" className="text-sm font-bold text-ink-600">Næste aftalte handling</h2>
            {lead.next_follow_up_at ? (
              <p className={`mt-1 text-lg font-bold tnum ${late ? "text-late" : ""}`}>
                {fmtWhen(lead.next_follow_up_at, now)}
                {late ? <span className="ml-2 text-sm font-semibold">{fmtOverdue(lead.next_follow_up_at, now)}</span> : null}
              </p>
            ) : (
              <p className="mt-1 font-semibold text-ink-500">Ingen opfølgning planlagt</p>
            )}
            {lead.next_action ? <p className="mt-1 text-ink-800">{lead.next_action}</p> : null}
          </section>

          {canWork && !closed ? (
            <section className="panel p-4 sm:p-5" aria-labelledby="h-register">
              <h2 id="h-register" className="mb-4 text-lg font-bold">Registrér</h2>
              <RegisterForm leadId={lead.id} days={days} />
            </section>
          ) : null}

          {/* Meetings */}
          <section id="moeder" className="panel p-4 sm:p-5" aria-labelledby="h-meetings">
            <h2 id="h-meetings" className="mb-3 text-lg font-bold">Møder</h2>
            {detail.appointments.length ? (
              <ul className="mb-4 divide-y divide-line">
                {detail.appointments.map((a) => (
                  <li key={a.id} className="py-2.5">
                    <p className="font-semibold tnum">
                      {fmtDateTime(a.starts_at)} · {meetingTypeLabel(a.type)}
                    </p>
                    <p className="text-sm text-ink-500">
                      {MEETING_STATUS[a.status]}
                      {a.location ? ` · ${a.location}` : ""}
                      {a.advisor ? ` · ${a.advisor}` : ""}
                    </p>
                    {a.status === "scheduled" && canWork ? <MeetingOutcome appointmentId={a.id} leadId={lead.id} /> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-ink-500">Ingen møder endnu.</p>
            )}
            {canWork && !closed ? (
              <details>
                <summary className="cursor-pointer font-semibold text-navy">Book et møde</summary>
                <div className="mt-3"><MeetingForm leadId={lead.id} days={days} /></div>
              </details>
            ) : null}
          </section>

          {canWork ? (
            <section className="panel p-4 sm:p-5" aria-labelledby="h-close">
              <h2 id="h-close" className="mb-3 text-lg font-bold">Afslut eller skift status</h2>
              <div className="space-y-3">
                {lead.status !== "won" ? (
                  <details>
                    <summary className="cursor-pointer font-semibold text-go-text">Vundet – kunden er blevet kunde</summary>
                    <div className="mt-3"><WonForm leadId={lead.id} /></div>
                  </details>
                ) : null}
                {lead.status !== "lost" ? (
                  <details>
                    <summary className="cursor-pointer font-semibold text-late">Tabt</summary>
                    <div className="mt-3"><LostForm leadId={lead.id} /></div>
                  </details>
                ) : null}
                <details>
                  <summary className="cursor-pointer font-semibold text-ink-700">
                    {closed ? "Genåbn leadet" : "Skift status manuelt"}
                  </summary>
                  <div className="mt-3"><StatusForm leadId={lead.id} current={lead.status} /></div>
                </details>
              </div>
            </section>
          ) : null}

          {isAdmin ? (
            <section className="panel p-4 sm:p-5" aria-labelledby="h-assign">
              <h2 id="h-assign" className="mb-3 text-lg font-bold">Tildeling</h2>
              <AssignForm leadId={lead.id} current={lead.assigned_to} advisors={advisors} />
            </section>
          ) : null}

          {/* Activity log */}
          <section className="panel p-4 sm:p-5" aria-labelledby="h-log">
            <h2 id="h-log" className="mb-3 text-lg font-bold">Aktivitetslog</h2>
            <ol className="relative space-y-4 border-l-2 border-line pl-5">
              {detail.events.map((e) => (
                <EventItem key={e.id} event={e} noteBody={typeof e.payload.note_id === "string" ? notes.get(e.payload.note_id)?.body : undefined} />
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="panel p-4 sm:p-5" aria-labelledby="h-answers">
            <h2 id="h-answers" className="mb-3 text-lg font-bold">Kundens svar</h2>
            <Facts
              rows={[
                ["Segment (kundens valg)", segmentLabel(lead.lead_type)],
                ["Forsikringer", lead.selected_products.length ? lead.selected_products.map(productLabel).join(", ") : null],
                ["Vigtigst", goalLabel(lead.primary_goal)],
                ["Nuværende selskab", lead.current_provider],
                ["Foretrukken kontakt", contactLabel(lead.preferred_contact_method)],
                ["Branche", lead.industry],
                ["Størrelse", employeesLabel(lead.employees_range ?? detail.company?.employee_range)],
                ["Omsætning (beregner)", lead.form_answers.revenue_mio_dkk != null ? `${String(lead.form_answers.revenue_mio_dkk)} mio. kr.` : null],
                ["Ansatte (beregner)", lead.form_answers.employees != null ? String(lead.form_answers.employees) : null],
              ]}
            />
            {lead.form_answers.calculator_prices || lead.form_answers.calculator_unknown_price ? (
              <div className="mt-4 rounded-lg border border-dashed border-ink-300 p-3">
                <p className="text-sm font-bold">Fra pristjekket</p>
                {Array.isArray(lead.form_answers.calculator_prices) ? (
                  <ul className="mt-1 space-y-0.5 text-sm tnum">
                    {(lead.form_answers.calculator_prices as string[]).map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                ) : null}
                {lead.form_answers.calculator_total_yearly_dkk != null ? (
                  <p className="mt-1 text-lg font-bold tnum">
                    {fmtDkk(Number(lead.form_answers.calculator_total_yearly_dkk), true)} pr. år i alt
                  </p>
                ) : null}
                {lead.form_answers.calculator_unknown_price === true ? (
                  <p className="mt-1 text-sm font-semibold">Kunden kender ikke sin pris – find beløbet sammen i samtalen.</p>
                ) : null}
                {typeof lead.form_answers.calculator_scenario === "string" ? (
                  <p className="mt-1 text-sm text-ink-600">Regneeksempel kunden så: {lead.form_answers.calculator_scenario}</p>
                ) : null}
                <p className="mt-1 text-sm text-ink-600">Kundens egne tal fra hjemmesiden – ikke kontrolleret og ikke et tilbud.</p>
              </div>
            ) : null}
            {lead.comment ? (
              <blockquote className="mt-3 whitespace-pre-line border-l-4 border-ink-200 pl-3 text-ink-800">{lead.comment}</blockquote>
            ) : null}
            {lead.calculator_estimate ? (
              <div className="mt-4 rounded-lg border border-dashed border-ink-300 p-3">
                <p className="text-sm font-bold">Estimat fra beregneren</p>
                <p className="text-lg font-bold tnum">
                  {fmtDkk(lead.calculator_estimate.low_dkk ?? null, true)} – {fmtDkk(lead.calculator_estimate.high_dkk ?? null, true)} pr. år
                </p>
                <p className="text-sm text-ink-600">
                  Det tal, kunden så på hjemmesiden. Et groft estimat – ikke et tilbud og ikke en lovet besparelse.
                </p>
              </div>
            ) : null}
          </section>

          <section className="panel p-4 sm:p-5" aria-labelledby="h-source">
            <h2 id="h-source" className="mb-3 text-lg font-bold">Kilde</h2>
            <Facts
              rows={[
                ["Formular", formSourceLabel(lead.form_source)],
                ["Modtaget", `${fmtDateTime(lead.created_at)} (${fmtAgo(lead.created_at, now)})`],
                ["Kanal", channelLabel(detail.channel)],
                ["Kampagne", campaignLabel(lead.utm_campaign)],
                ["utm_source", lead.utm_source ?? "Ukendt"],
                ["utm_medium", lead.utm_medium ?? "Ukendt"],
                ["utm_content", lead.utm_content ?? "Ukendt"],
                ["utm_term", lead.utm_term ?? "Ukendt"],
                ["Klik-id", [lead.fbclid && "Meta (fbclid)", lead.gclid && "Google (gclid)", lead.msclkid && "Microsoft (msclkid)"].filter(Boolean).join(", ") || "Ingen"],
                ["Landingsside", lead.landing_page ?? "Ukendt"],
                ["Henvisning", lead.referrer ?? "Ukendt"],
                ["Indsendelses-id", lead.submission_id],
              ]}
            />
            {detail.consent ? (
              <p className="mt-3 text-sm text-ink-500">
                Samtykke givet {fmtDateTime(detail.consent.created_at)}: “{detail.consent.text}”
              </p>
            ) : null}
          </section>

          <section className="panel p-4 sm:p-5" aria-labelledby="h-related">
            <h2 id="h-related" className="mb-1 text-lg font-bold">Andre henvendelser</h2>
            <p className="mb-3 text-sm text-ink-500">
              Samme telefon eller e-mail. Holdes adskilt – familier og virksomheder deler ofte nummer.
            </p>
            {detail.related.length ? (
              <ul className="divide-y divide-line">
                {detail.related.map((r) => (
                  <li key={r.id} className="py-2 text-sm">
                    {r.can_open ? (
                      <Link href={`/leads/${r.id}`} className="font-semibold underline-offset-4 hover:underline">
                        {r.first_name} · {fmtDateTime(r.created_at)}
                      </Link>
                    ) : (
                      <span className="font-semibold">{r.first_name} · {fmtDateTime(r.created_at)}</span>
                    )}
                    <span className="block text-ink-500">
                      {formSourceLabel(r.form_source, true)} · {segmentLabel(r.lead_type)} · {statusLabel(r.status)} ·{" "}
                      {r.owner_name ?? "ikke tildelt"} · match på {r.matched_on}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-500">Ingen andre henvendelser med samme telefon eller e-mail.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function Facts({ rows }: { rows: [string, string | null | undefined][] }) {
  const shown = rows.filter(([, v]) => v);
  return (
    <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-3 gap-y-1.5 text-sm">
      {shown.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-ink-500">{k}</dt>
          <dd className={`break-words ${v === "Ukendt" || v === "Ukendt kampagne" ? "text-ink-400" : "text-ink-900"}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function EventItem({ event, noteBody }: { event: LeadEvent; noteBody?: string }) {
  const p = event.payload;
  let detail: string | null = null;
  if (event.type === "follow_up_set" && typeof p.at === "string") {
    detail = `${fmtDateTime(p.at)}${p.next_action ? ` · ${String(p.next_action)}` : ""}`;
  } else if ((event.type === "meeting_booked" || event.type === "meeting_held") && typeof p.starts_at === "string") {
    detail = `${fmtDateTime(p.starts_at)}${p.type ? ` · ${meetingTypeLabel(String(p.type))}` : ""}`;
  } else if (event.type === "won") {
    detail = `Årspræmie ${fmtDkk(p.premium_dkk as number | null)} · provision ${fmtDkk(p.commission_dkk as number | null)}`;
  } else if (event.type === "lost") {
    detail = `Årsag: ${lostReasonLabel(p.reason as string)}`;
  } else if (event.type === "status_changed") {
    detail = `${statusLabel(p.from as string)} → ${statusLabel(p.to as string)}`;
  } else if (event.type === "lead_created") {
    detail = formSourceLabel(p.form_source as string);
  }
  return (
    <li className="relative">
      <span
        className={`absolute -left-[1.6rem] top-1.5 size-3 rounded-full border-2 border-surface ${
          event.type === "won" ? "bg-go" : event.type === "lost" ? "bg-late" : event.actor ? "bg-navy" : "bg-ink-300"
        }`}
        aria-hidden="true"
      />
      <p className="text-sm">
        <strong>{eventLabel(event.type)}</strong>
        {detail ? <span className="text-ink-700"> · {detail}</span> : null}
      </p>
      {noteBody ? <p className="mt-1 whitespace-pre-line rounded-lg bg-ink-50 px-3 py-2 text-[0.9375rem]">{noteBody}</p> : null}
      <p className="mt-0.5 text-xs text-ink-500 tnum">
        {fmtDateTime(event.created_at)} · {event.actor ?? "Hjemmesiden"}
      </p>
    </li>
  );
}
