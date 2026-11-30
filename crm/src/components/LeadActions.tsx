"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  assignLead,
  bookMeeting,
  closeLost,
  closeWon,
  registerActivity,
  setStatus,
  updateMeeting,
  type ActionResult,
} from "@/app/(app)/actions";
import { LOST_REASONS, MEETING_TYPES, PIPELINE } from "@/lib/labels";
import { QUICK_TIMES, type DayChoice } from "@/lib/time";

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return state.ok ? (
    <p role="status" className="rounded-lg bg-go-50 px-3 py-2 text-sm font-semibold text-ink-800">
      {state.message ?? "Gemt."}
    </p>
  ) : (
    <p role="alert" className="rounded-lg bg-late-bg px-3 py-2 text-sm font-semibold text-late">
      {state.error}
    </p>
  );
}

/** Resets a form after a successful save, so the next entry starts clean. */
function useResetOnOk(state: ActionResult | null) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

function DayTimePicker({
  days,
  dayName,
  timeName,
  dateName,
  customTimeName,
  legend,
}: {
  days: DayChoice[];
  dayName: string;
  timeName: string;
  dateName: string;
  customTimeName?: string;
  legend: string;
}) {
  const [custom, setCustom] = useState(false);
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      {!custom ? (
        <div className="flex flex-wrap gap-2">
          {days.map((d) => (
            <label key={d.value} className="chip relative">
              <input type="radio" name={dayName} value={d.value} />
              {d.label}
              <small>{d.sub}</small>
            </label>
          ))}
          <button type="button" className="chip" onClick={() => setCustom(true)}>
            Anden dag
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <input type="date" name={dateName} className="field max-w-[12rem]" aria-label="Dato" />
          <button type="button" className="text-sm font-semibold text-ink-600 underline" onClick={() => setCustom(false)}>
            Hurtigvalg
          </button>
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Klokkeslæt">
        {QUICK_TIMES.map((t) => (
          <label key={t} className="chip relative tnum">
            <input type="radio" name={timeName} value={t} />
            {t.replace(":", ".")}
          </label>
        ))}
        {customTimeName ? (
          <input type="time" name={customTimeName} className="field w-[7.5rem]" aria-label="Andet klokkeslæt" step={300} />
        ) : null}
      </div>
    </fieldset>
  );
}

const OUTCOMES = [
  { value: "call_reached", label: "Talt med kunden" },
  { value: "call_no_answer", label: "Intet svar" },
  { value: "note", label: "Kun note" },
  { value: "follow_up", label: "Kun opfølgning" },
  { value: "proposal_sent", label: "Tilbud sendt" },
];

/**
 * The registration after a call — built for the phone between meetings:
 * one tap for what happened, a short note, one tap for the day, one for the
 * time, save.
 */
export function RegisterForm({ leadId, days }: { leadId: string; days: DayChoice[] }) {
  const [state, action, pending] = useActionState(registerActivity, null);
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="space-y-4">
      <input type="hidden" name="leadId" value={leadId} />
      <fieldset>
        <legend className="label">Hvad skete der?</legend>
        <div className="flex flex-wrap gap-2">
          {OUTCOMES.map((o, i) => (
            <label key={o.value} className="chip relative">
              <input type="radio" name="kind" value={o.value} defaultChecked={i === 0} required />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor={`note-${leadId}`}>Note</label>
        <textarea id={`note-${leadId}`} name="note" className="field" placeholder="Hvad blev aftalt?" maxLength={4000} />
      </div>
      <DayTimePicker
        days={days}
        dayName="followDay"
        timeName="followTime"
        dateName="followDate"
        customTimeName="followTimeCustom"
        legend="Næste opfølgning"
      />
      <div>
        <label className="label" htmlFor={`next-${leadId}`}>Næste handling</label>
        <input id={`next-${leadId}`} name="nextAction" className="field" placeholder="Fx Ring og hør om tilbuddet" maxLength={300} />
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" name="clearFollowUp" className="size-4" />
        Fjern den nuværende opfølgning uden at sætte en ny
      </label>
      <Result state={state} />
      <button className="btn btn-go w-full sm:w-auto" disabled={pending}>
        {pending ? "Gemmer…" : "Gem registrering"}
      </button>
    </form>
  );
}

export function MeetingForm({ leadId, days }: { leadId: string; days: DayChoice[] }) {
  const [state, action, pending] = useActionState(bookMeeting, null);
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="space-y-4">
      <input type="hidden" name="leadId" value={leadId} />
      <DayTimePicker days={days} dayName="meetingDay" timeName="meetingTime" dateName="meetingDate" legend="Hvornår?" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor={`mt-${leadId}`}>Mødeform</label>
          <select id={`mt-${leadId}`} name="type" className="field" defaultValue="phone">
            {MEETING_TYPES.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`md-${leadId}`}>Varighed</label>
          <select id={`md-${leadId}`} name="minutes" className="field" defaultValue="45">
            {[15, 30, 45, 60, 90].map((m) => (
              <option key={m} value={m}>{m} min.</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`ml-${leadId}`}>Sted</label>
          <input id={`ml-${leadId}`} name="location" className="field" placeholder="Adresse eller link" />
        </div>
      </div>
      <Result state={state} />
      <button className="btn btn-navy" disabled={pending}>{pending ? "Booker…" : "Book møde"}</button>
    </form>
  );
}

export function MeetingOutcome({ appointmentId, leadId }: { appointmentId: string; leadId: string }) {
  const [state, action, pending] = useActionState(updateMeeting, null);
  return (
    <form action={action} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="appointmentId" value={appointmentId} />
      <input type="hidden" name="leadId" value={leadId} />
      <button name="status" value="completed" className="btn btn-quiet btn-sm" disabled={pending}>Afholdt</button>
      <button name="status" value="no_show" className="btn btn-quiet btn-sm" disabled={pending}>Mødte ikke op</button>
      <button name="status" value="cancelled" className="btn btn-quiet btn-sm" disabled={pending}>Aflyst</button>
      <Result state={state} />
    </form>
  );
}

export function WonForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(closeWon, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="leadId" value={leadId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`prem-${leadId}`}>Faktisk årspræmie (kr.)</label>
          <input id={`prem-${leadId}`} name="premium" inputMode="decimal" className="field tnum" placeholder="fx 18.500" />
        </div>
        <div>
          <label className="label" htmlFor={`comm-${leadId}`}>Provision (kr.), hvis kendt</label>
          <input id={`comm-${leadId}`} name="commission" inputMode="decimal" className="field tnum" placeholder="fx 2.775" />
        </div>
      </div>
      <input name="note" className="field" placeholder="Note (valgfri)" />
      <Result state={state} />
      <button className="btn btn-go" disabled={pending}>{pending ? "Gemmer…" : "Registrér som vundet"}</button>
    </form>
  );
}

export function LostForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(closeLost, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="leadId" value={leadId} />
      <div>
        <label className="label" htmlFor={`reason-${leadId}`}>Årsag</label>
        <select id={`reason-${leadId}`} name="reason" className="field" required defaultValue="">
          <option value="" disabled>Vælg årsag</option>
          {LOST_REASONS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>
      <input name="note" className="field" placeholder="Note (valgfri)" />
      <Result state={state} />
      <button className="btn btn-danger" disabled={pending}>{pending ? "Gemmer…" : "Registrér som tabt"}</button>
    </form>
  );
}

export function StatusForm({ leadId, current }: { leadId: string; current: string }) {
  const [state, action, pending] = useActionState(setStatus, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="leadId" value={leadId} />
      <p className="text-sm text-ink-600">
        Spring trin over eller genåbn et afsluttet lead. Status flytter sig også selv, når du registrerer opkald, møder og tilbud.
      </p>
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor={`st-${leadId}`}>Status</label>
        <select id={`st-${leadId}`} name="status" className="field max-w-xs" defaultValue={PIPELINE.some((p) => p.value === current && !["won", "lost"].includes(current)) ? current : "contacted"}>
          {PIPELINE.filter((p) => p.value !== "won" && p.value !== "lost").map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        <button className="btn btn-quiet" disabled={pending}>Skift status</button>
      </div>
      <Result state={state} />
    </form>
  );
}

export function AssignForm({
  leadId,
  current,
  advisors,
}: {
  leadId: string;
  current: string | null;
  advisors: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState(assignLead, null);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="leadId" value={leadId} />
      <div>
        <label className="label" htmlFor={`as-${leadId}`}>Ansvarlig rådgiver</label>
        <select id={`as-${leadId}`} name="advisor" defaultValue={current ?? ""} className="field min-w-[14rem]">
          <option value="">Ingen – læg i den fælles kø</option>
          {advisors.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>
      <button className="btn btn-quiet" disabled={pending}>{pending ? "Gemmer…" : "Tildel"}</button>
      <div className="basis-full"><Result state={state} /></div>
    </form>
  );
}
