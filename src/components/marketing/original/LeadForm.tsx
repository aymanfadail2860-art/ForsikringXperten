"use client";

import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { leadFormCopy } from "@/content/pageCopy";
import { getAttribution } from "@/lib/attribution/attribution";
import { trackEvent } from "@/lib/analytics/track";
import { metaLeadContext, trackMetaLead } from "@/lib/analytics/meta";
import type { CallbackFormSource } from "@/lib/leads/formSource";
import { cn } from "@/lib/utils/cn";

/**
 * The original's "Bliv ringet op" form — same fields, texts and look — sent
 * to the project's lead intake (/api/leads, `{ form: "callback" }`).
 *
 *   • The thank-you shows only after the server answers `{ ok: true }`,
 *     which it sends only once the lead is stored.
 *   • On failure the visitor sees a short message, keeps everything typed
 *     (the inputs stay mounted) and can send again.
 *   • One submission id per form, reused on every retry, plus a guard while
 *     a send is in flight: a double tap cannot create two leads.
 */
const schema = z.object({
  name: z.string().trim().min(2, leadFormCopy.errors.name).max(100),
  phone: z
    .string()
    .trim()
    .min(8, leadFormCopy.errors.phone)
    .max(20)
    .regex(/^[0-9+\s()-]+$/, "Telefonnummeret må kun indeholde tal"),
  email: z.string().trim().email(leadFormCopy.errors.email).max(255),
  company: z.string().trim().max(120).optional(),
  message: z.string().trim().max(1000).optional(),
  consent: z.literal(true, { message: leadFormCopy.errors.consent }),
});

type Errors = Partial<Record<keyof z.infer<typeof schema> | "segment", string>>;

/** The front page's segment question (approved by the owner 2026-11-29). */
export const segmentQuestion = {
  legend: "Gælder det dig privat eller din virksomhed?",
  options: [
    { value: "privat", label: "Privat" },
    { value: "erhverv", label: "Erhverv" },
  ],
  error: "Vælg privat eller erhverv",
} as const;

const input =
  "mt-1.5 block w-full rounded-xl border border-ink-100 bg-surface px-3.5 py-2.5 text-[0.9375rem] text-ink-900 placeholder:text-ink-400 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";

function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  /** Shown under the label: why we ask, or what we will do with it. */
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-small font-medium text-ink-900">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-caption text-ink-500">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-caption font-medium text-danger-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** aria wiring for an input inside <Field>. */
const describe = (id: string, error?: string, hint?: boolean) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined,
});

export type CalculatorAnswers = {
  products: string[];
  /** Pristjek: the amounts the customer typed, as typed. */
  prices?: { product: string; amount: number; period: "md" | "aar" }[];
  /** Pristjek: "Jeg kender ikke min pris". */
  unknownPrice?: boolean;
  /** Pristjek: the yearly total shown to the customer. */
  totalYearly?: number;
  /** Pristjek: the scenario percentage the customer chose. */
  scenarioPct?: number;
  revenueMio?: number;
  employees?: number;
  provider?: string;
};

export function LeadForm({
  business = false,
  compact = false,
  heading = leadFormCopy.heading,
  cta = leadFormCopy.cta,
  idPrefix = "lf",
  formSource,
  leadType,
  askSegment = false,
  calculator,
  bare = false,
  lead = leadFormCopy.lead,
  onDone,
}: {
  business?: boolean;
  compact?: boolean;
  heading?: string;
  cta?: string;
  /** Keeps input ids unique when two forms are on the same page. */
  idPrefix?: string;
  /** Which form this is — stored with the lead and shown in the CRM. */
  formSource: CallbackFormSource;
  /**
   * The segment stored with the lead, when the page already knows it
   * (/privat, /erhverv, the calculator). Leave out and set `askSegment` where
   * the customer must choose (the front page).
   */
  leadType?: "privat" | "erhverv";
  /** Ask "Gælder det dig privat eller din virksomhed?" — both options start unselected. */
  askSegment?: boolean;
  /** The calculator's answers, when the form sits under its result. */
  calculator?: CalculatorAnswers;
  /** Inside another card (the pristjek): no card of its own, no heading. */
  bare?: boolean;
  /** The line under the heading — what happens when the form is sent. */
  lead?: string;
  /** Called once the server has confirmed the lead is stored. */
  onDone?: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [consent, setConsent] = useState(false);
  const [segment, setSegment] = useState<"privat" | "erhverv" | null>(null);
  const chosenType = askSegment ? segment : (leadType ?? null);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const submissionId = useRef<string | null>(null);
  const id = (n: string) => `${idPrefix}-${n}`;

  if (done) {
    return (
      <div role="status" className="glass-card p-8 text-center">
        <h3 className="text-[1.25rem] font-bold">{leadFormCopy.thanksTitle}</h3>
        <p className="mt-2 text-small text-ink-500">{leadFormCopy.thanksBody}</p>
      </div>
    );
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // A second tap while the first send is under way does nothing.
    if (inFlight.current) return;
    const f = new FormData(e.currentTarget);
    const result = schema.safeParse({
      name: String(f.get("name") ?? ""),
      phone: String(f.get("phone") ?? ""),
      email: String(f.get("email") ?? ""),
      company: String(f.get("company") ?? ""),
      message: String(f.get("message") ?? ""),
      consent,
    });
    const segmentMissing = askSegment && !segment;
    if (!result.success || segmentMissing || !chosenType) {
      const next: Errors = {};
      if (segmentMissing) next.segment = segmentQuestion.error;
      if (!result.success) {
        for (const issue of result.error.issues) {
          const key = issue.path[0] as keyof Errors;
          if (!next[key]) next[key] = issue.message;
        }
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setSendError(null);

    inFlight.current = true;
    setSending(true);
    // Same id for every retry of this form, so a send whose answer was lost
    // and is sent again lands on the same lead.
    submissionId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: "callback",
          formSource,
          leadType: chosenType,
          name: result.data.name,
          phone: result.data.phone,
          email: result.data.email,
          company: business ? result.data.company || undefined : undefined,
          message: result.data.message || undefined,
          consent: true,
          calculator,
          submissionId: submissionId.current,
          attribution: getAttribution(),
          meta: metaLeadContext(submissionId.current),
          website: String(f.get("website") ?? ""),
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { ok: boolean; error?: string; fields?: Record<string, string> }
        | null;

      if (!response.ok || !body?.ok) {
        if (body?.fields) {
          const next: Errors = {};
          for (const [k, v] of Object.entries(body.fields)) {
            if (k in schema.shape) next[k as keyof Errors] = v;
          }
          setErrors(next);
        }
        setSendError(body?.error ?? "Vi kunne ikke sende din henvendelse. Prøv igen.");
        trackEvent("lead_submit_failed", { lead_type: chosenType, form_source: formSource, http_status: response.status });
        return;
      }

      trackEvent("lead_submitted", { lead_type: chosenType, form_source: formSource });
      trackMetaLead(submissionId.current, formSource);
      setDone(true);
      onDone?.();
    } catch {
      setSendError("Vi kunne ikke få forbindelse. Tjek din internetforbindelse og prøv igen.");
      trackEvent("lead_submit_failed", { lead_type: chosenType, form_source: formSource, reason: "network" });
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={sending}
      className={bare ? "" : "glass-card p-6 sm:p-8"}
      data-original-leadform=""
      // The mobile sticky bar steps aside while this form is on screen, so it
      // never covers the fields or the send button.
      data-sticky-yield=""
      data-form-source={formSource}
    >
      {/* Bot trap — hidden from people, filled by scripts. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {heading ? <h3 className="text-[1.25rem] font-bold tracking-[-0.01em]">{heading}</h3> : null}
      <p className={cn("text-small text-ink-500", heading && "mt-1")}>{lead}</p>
      {askSegment ? (
        <fieldset className="mt-6" aria-describedby={errors.segment ? id("segment-error") : undefined}>
          <legend className="text-small font-medium text-ink-900">{segmentQuestion.legend}</legend>
          {/* Two choices on one line at every width; neither is preselected. */}
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {segmentQuestion.options.map((o) => (
              <label
                key={o.value}
                className={cn(
                  "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border text-[0.9375rem] font-semibold transition-colors",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-navy/40",
                  segment === o.value
                    ? "border-accent-600 bg-accent-600/5 text-ink-900"
                    : "border-ink-100 bg-surface text-ink-700 hover:border-accent-600/50",
                )}
              >
                <input
                  type="radio"
                  name="segment"
                  value={o.value}
                  checked={segment === o.value}
                  onChange={() => {
                    setSegment(o.value);
                    setErrors((e) => ({ ...e, segment: undefined }));
                  }}
                  className="size-4 accent-accent-600"
                />
                {o.label}
              </label>
            ))}
          </div>
          {errors.segment ? (
            <p id={id("segment-error")} className="mt-1 text-caption text-danger-500">
              {errors.segment}
            </p>
          ) : null}
        </fieldset>
      ) : null}
      <div className={compact ? "mt-6 space-y-4" : "mt-6 grid gap-4 sm:grid-cols-2"}>
        <Field id={id("name")} label="Navn" error={errors.name}>
          <input id={id("name")} name="name" autoComplete="name" placeholder="Dit fulde navn" className={input} {...describe(id("name"), errors.name)} />
        </Field>
        <Field id={id("phone")} label="Telefon" error={errors.phone} hint={leadFormCopy.phoneHint}>
          <input id={id("phone")} name="phone" type="tel" autoComplete="tel" placeholder="12 34 56 78" className={input} {...describe(id("phone"), errors.phone, true)} />
        </Field>
        <Field id={id("email")} label="E-mail" error={errors.email} className={compact ? "" : "sm:col-span-2"}>
          <input id={id("email")} name="email" type="email" autoComplete="email" placeholder="dig@mail.dk" className={input} {...describe(id("email"), errors.email)} />
        </Field>
        {business ? (
          <Field id={id("company")} label="Virksomhed" error={errors.company} className={compact ? "" : "sm:col-span-2"}>
            <input id={id("company")} name="company" autoComplete="organization" placeholder="Virksomhedens navn" className={input} {...describe(id("company"), errors.company)} />
          </Field>
        ) : null}
        <Field id={id("message")} label="Kommentar (valgfri)" error={errors.message} className={compact ? "" : "sm:col-span-2"}>
          <textarea id={id("message")} name="message" rows={3} placeholder="Fortæl kort om din situation" className={input} />
        </Field>
      </div>
      <div className="mt-5 flex items-start gap-3">
        <input
          id={id("consent")}
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 rounded-full border-ink-300 accent-accent-600"
        />
        <label htmlFor={id("consent")} className="text-caption leading-relaxed text-ink-500">
          {leadFormCopy.consent}
        </label>
      </div>
      {errors.consent ? <p className="mt-2 text-caption font-medium text-danger-700">{errors.consent}</p> : null}
      {sendError ? (
        <p role="alert" className="mt-4 rounded-xl bg-danger-50 px-3.5 py-2.5 text-small text-danger-700">
          {sendError}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={sending}
        className={cn(
          "shadow-cta mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-accent-600 px-8 text-body font-semibold text-navy transition-colors hover:bg-accent-hover disabled:opacity-70",
        )}
      >
        {sending ? (
          <>
            <svg aria-hidden="true" className="size-4 animate-spin" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
              <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Sender…
          </>
        ) : (
          cta
        )}
      </button>
      <p className="mt-3 text-center text-caption text-ink-500">{leadFormCopy.footnote}</p>
    </form>
  );
}
