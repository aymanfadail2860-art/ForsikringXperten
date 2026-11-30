import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { rpc } from "@/lib/db";
import type { Workday } from "@/lib/types";
import { fullName, meetingTypeLabel } from "@/lib/labels";
import { dkDateString, fmtTime, TZ } from "@/lib/time";
import { CallRow, PlainRow, QueueRow } from "@/components/LeadRows";
import { LiveRefresh } from "@/components/LiveRefresh";
import { Empty, Notice } from "@/components/ui";

export const metadata = { title: "Min arbejdsdag" };
export const dynamic = "force-dynamic";

const dayHeading = new Intl.DateTimeFormat("da-DK", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
const meetingDay = new Intl.DateTimeFormat("da-DK", { timeZone: TZ, weekday: "long", day: "numeric", month: "short" });

/**
 * The first screen after login. Ordered by urgency: what is overdue, who to
 * call today, which meetings are coming, which new leads are waiting.
 */
export default async function WorkdayPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireStaff();
  const sp = await searchParams;
  const scope = me.role === "admin" && sp.visning === "team" ? "team" : "me";
  const day = await rpc<Workday>("crm_workday", { p_scope: scope });
  const now = new Date(day.now);
  const team = day.scope === "team";

  const next = day.overdue[0] ?? day.today[0] ?? null;
  const meetingsByDay = new Map<string, Workday["meetings"]>();
  for (const m of day.meetings) {
    const key = dkDateString(new Date(m.starts_at));
    meetingsByDay.set(key, [...(meetingsByDay.get(key) ?? []), m]);
  }
  const todayKey = dkDateString(now);
  const heading = dayHeading.format(now);

  return (
    <>
      <LiveRefresh seconds={30} queueCount={day.queue.length} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink-500">{heading.charAt(0).toUpperCase() + heading.slice(1)}</p>
          <h1 className="text-2xl font-bold tracking-tight lg:text-[1.75rem]">
            {team ? "Teamets arbejdsdag" : "Min arbejdsdag"}
          </h1>
          <p className="mt-1 text-ink-600 tnum">
            <span className={day.overdue.length ? "font-semibold text-late" : ""}>{day.overdue.length} forfaldne</span>
            {" · "}
            {day.today.length} opkald i dag · {day.meetings.filter((m) => dkDateString(new Date(m.starts_at)) === todayKey).length} møder i dag
            {" · "}
            {day.queue.length} i køen
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {me.role === "admin" ? (
            <div className="flex rounded-lg border border-line-strong bg-surface p-0.5 text-sm font-semibold">
              <Link
                href="/"
                aria-current={!team ? "page" : undefined}
                className={`rounded-md px-3 py-2 ${!team ? "bg-navy text-white" : "text-ink-600"}`}
              >
                Mine
              </Link>
              <Link
                href="/?visning=team"
                aria-current={team ? "page" : undefined}
                className={`rounded-md px-3 py-2 ${team ? "bg-navy text-white" : "text-ink-600"}`}
              >
                Hele teamet
              </Link>
            </div>
          ) : null}
          {next ? (
            <Link href={`/leads/${next.id}`} className="btn btn-go">
              Næste kunde: {next.first_name}
              <span aria-hidden="true">→</span>
            </Link>
          ) : null}
        </div>
      </div>

      {sp.fejl === "kun-admin" ? (
        <div className="mb-4">
          <Notice tone="error">Den side er kun for administratorer.</Notice>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <section aria-labelledby="h-overdue" className="panel overflow-hidden">
            <h2 id="h-overdue" className="flex items-center justify-between border-b border-line px-4 py-3 font-bold">
              <span>Forfaldne opfølgninger</span>
              <span className={`tnum rounded-md px-2 py-0.5 text-sm ${day.overdue.length ? "bg-late-bg text-late" : "text-ink-400"}`}>
                {day.overdue.length}
              </span>
            </h2>
            {day.overdue.length ? (
              <ul className="divide-y divide-line">
                {day.overdue.map((l) => (
                  <CallRow key={l.id} lead={l} now={now} tone="late" showOwner={team} />
                ))}
              </ul>
            ) : (
              <Empty>Intet er forfaldent. Godt gået.</Empty>
            )}
          </section>

          <section aria-labelledby="h-today" className="panel overflow-hidden">
            <h2 id="h-today" className="flex items-center justify-between border-b border-line px-4 py-3 font-bold">
              <span>Dagens opkald</span>
              <span className={`tnum rounded-md px-2 py-0.5 text-sm ${day.today.length ? "bg-today-bg text-today" : "text-ink-400"}`}>
                {day.today.length}
              </span>
            </h2>
            {day.today.length ? (
              <ul className="divide-y divide-line">
                {day.today.map((l) => (
                  <CallRow key={l.id} lead={l} now={now} tone="today" showOwner={team} />
                ))}
              </ul>
            ) : (
              <Empty>Ingen planlagte opkald resten af dagen.</Empty>
            )}
          </section>

          {day.no_next_step.length ? (
            <section aria-labelledby="h-nostep" className="panel overflow-hidden">
              <h2 id="h-nostep" className="border-b border-line px-4 py-3 font-bold">
                Uden næste skridt
                <span className="ml-2 text-sm font-medium text-ink-500">åbne leads uden opfølgning eller møde</span>
              </h2>
              <ul className="divide-y divide-line">
                {day.no_next_step.map((l) => (
                  <PlainRow key={l.id} lead={l} now={now} showOwner={team} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          {day.meetings_without_outcome.length ? (
            <section aria-labelledby="h-outcome" className="panel overflow-hidden border-today/40">
              <h2 id="h-outcome" className="border-b border-line bg-today-bg px-4 py-3 font-bold text-today">
                Møder der mangler udfald
              </h2>
              <ul className="divide-y divide-line">
                {day.meetings_without_outcome.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <Link href={`/leads/${m.lead.id}#moeder`} className="font-semibold underline-offset-4 hover:underline">
                        {fullName(m.lead)}
                      </Link>
                      <p className="text-sm text-ink-500 tnum">
                        {meetingDay.format(new Date(m.starts_at))} kl. {fmtTime(m.starts_at)} · {meetingTypeLabel(m.type)}
                      </p>
                    </div>
                    <Link href={`/leads/${m.lead.id}#moeder`} className="btn btn-quiet btn-sm">
                      Registrér
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="h-meetings" className="panel overflow-hidden">
            <h2 id="h-meetings" className="border-b border-line px-4 py-3 font-bold">
              Kommende møder <span className="text-sm font-medium text-ink-500">7 dage</span>
            </h2>
            {day.meetings.length ? (
              <div className="divide-y divide-line">
                {[...meetingsByDay.entries()].map(([key, list]) => (
                  <div key={key} className="px-4 py-3">
                    <p className="mb-2 text-sm font-bold text-ink-600">
                      {key === todayKey ? "I dag" : meetingDay.format(new Date(list[0]!.starts_at))}
                    </p>
                    <ul className="space-y-2">
                      {list.map((m) => (
                        <li key={m.id} className="grid grid-cols-[3.5rem_1fr] gap-3">
                          <span className="tnum text-lg font-bold">{fmtTime(m.starts_at)}</span>
                          <span>
                            <Link href={`/leads/${m.lead.id}`} className="font-semibold underline-offset-4 hover:underline">
                              {fullName(m.lead)}
                            </Link>
                            <span className="block text-sm text-ink-500">
                              {meetingTypeLabel(m.type)}
                              {m.location ? ` · ${m.location}` : ""}
                              {team && m.advisor_name ? ` · ${m.advisor_name}` : ""}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <Empty>Ingen møder den næste uge.</Empty>
            )}
          </section>

          <section aria-labelledby="h-queue" className="panel overflow-hidden">
            <h2 id="h-queue" className="flex items-center justify-between border-b border-line px-4 py-3 font-bold">
              <span>Nye leads der venter</span>
              <Link href="/koe" className="text-sm font-semibold text-ink-600 underline-offset-4 hover:underline">
                Hele køen ({day.queue.length})
              </Link>
            </h2>
            {day.queue.length ? (
              <ul className="divide-y divide-line">
                {day.queue.slice(0, 5).map((q) => (
                  <QueueRow key={q.id} item={q} now={now} />
                ))}
              </ul>
            ) : (
              <Empty>Køen er tom. Nye henvendelser dukker op her af sig selv.</Empty>
            )}
          </section>

          {day.team ? (
            <section aria-labelledby="h-team" className="panel overflow-hidden">
              <h2 id="h-team" className="border-b border-line px-4 py-3 font-bold">Teamet</h2>
              <table className="w-full text-sm">
                <thead className="text-left text-ink-500">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Rådgiver</th>
                    <th className="px-2 py-2 text-right font-semibold">Åbne</th>
                    <th className="px-2 py-2 text-right font-semibold">Forfaldne</th>
                    <th className="px-4 py-2 text-right font-semibold">I dag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tnum">
                  {day.team.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-2">
                        <Link href={`/leads?advisor=${t.id}`} className="font-semibold underline-offset-4 hover:underline">
                          {t.name}
                        </Link>
                      </td>
                      <td className="px-2 py-2 text-right">{t.open}</td>
                      <td className={`px-2 py-2 text-right ${t.overdue ? "font-bold text-late" : ""}`}>{t.overdue}</td>
                      <td className="px-4 py-2 text-right">{t.today}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
