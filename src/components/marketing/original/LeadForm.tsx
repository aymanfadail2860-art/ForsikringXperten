"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { leadFormCopy } from "@/content/pageCopy";
import { cn } from "@/lib/utils/cn";

/**
 * The original's "Bliv ringet op" form, restored as it was.
 *
 * ⚠️ As in the original, the form validates in the browser and shows a thank-
 * you message — it does not send the details anywhere. Wiring it to
 * /api/leads (and to the stored consent text) is a proposal awaiting the
 * owner's yes; see docs/copy/arbejdsudkast.md.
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

type Errors = Partial<Record<keyof z.infer<typeof schema>, string>>;

const input =
  "mt-1.5 block w-full rounded-xl border border-ink-100 bg-surface px-3.5 py-2.5 text-[0.9375rem] text-ink-900 placeholder:text-ink-400 focus:border-sky-soft focus:outline-none focus:ring-2 focus:ring-sky-soft/60";

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-small font-medium text-ink-900">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-caption text-danger-500">{error}</p> : null}
    </div>
  );
}

export function LeadForm({
  business = false,
  compact = false,
  heading = leadFormCopy.heading,
  cta = leadFormCopy.cta,
  idPrefix = "lf",
}: {
  business?: boolean;
  compact?: boolean;
  heading?: string;
  cta?: string;
  /** Keeps input ids unique when two forms are on the same page. */
  idPrefix?: string;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const id = (n: string) => `${idPrefix}-${n}`;

  if (done) {
    return (
      <div role="status" className="glass-card p-8 text-center">
        <h3 className="text-[1.25rem] font-bold">{leadFormCopy.thanksTitle}</h3>
        <p className="mt-2 text-small text-ink-500">{leadFormCopy.thanksBody}</p>
      </div>
    );
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const result = schema.safeParse({
      name: String(f.get("name") ?? ""),
      phone: String(f.get("phone") ?? ""),
      email: String(f.get("email") ?? ""),
      company: String(f.get("company") ?? ""),
      message: String(f.get("message") ?? ""),
      consent,
    });
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof Errors;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setDone(true);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="glass-card p-6 sm:p-8" data-original-leadform="">
      <h3 className="text-[1.25rem] font-bold tracking-[-0.01em]">{heading}</h3>
      <p className="mt-1 text-small text-ink-500">{leadFormCopy.lead}</p>
      <div className={compact ? "mt-6 space-y-4" : "mt-6 grid gap-4 sm:grid-cols-2"}>
        <Field id={id("name")} label="Navn" error={errors.name}>
          <input id={id("name")} name="name" autoComplete="name" placeholder="Dit fulde navn" className={input} />
        </Field>
        <Field id={id("phone")} label="Telefon" error={errors.phone}>
          <input id={id("phone")} name="phone" type="tel" autoComplete="tel" placeholder="+45 12 34 56 78" className={input} />
        </Field>
        <Field id={id("email")} label="E-mail" error={errors.email} className={compact ? "" : "sm:col-span-2"}>
          <input id={id("email")} name="email" type="email" autoComplete="email" placeholder="dig@mail.dk" className={input} />
        </Field>
        {business ? (
          <Field id={id("company")} label="Virksomhed" error={errors.company} className={compact ? "" : "sm:col-span-2"}>
            <input id={id("company")} name="company" autoComplete="organization" placeholder="Virksomhedens navn" className={input} />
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
      {errors.consent ? <p className="mt-2 text-caption text-danger-500">{errors.consent}</p> : null}
      <button
        type="submit"
        className={cn(
          "shadow-cta mt-6 inline-flex h-14 w-full items-center justify-center rounded-full bg-accent-600 px-8 text-body font-semibold text-white transition-colors hover:bg-accent-700",
        )}
      >
        {cta}
      </button>
      <p className="mt-3 text-center text-caption text-ink-500">{leadFormCopy.footnote}</p>
    </form>
  );
}
