"use client";

import { useEffect, useMemo, useState } from "react";
import { LeadForm } from "./LeadForm";
import { ArrowLeft, ArrowRight, Sparkle } from "./Icons";
import { calculatorCopy as c, estimateSavings } from "@/content/pageCopy";
import { cn } from "@/lib/utils/cn";

/**
 * The original's three-step savings calculator ("Beregn din besparelse"),
 * restored with its texts and its estimate (9–27 % of base premiums). The
 * result shows the original's form, which sends the answers with the lead.
 */
type Segment = "privat" | "erhverv";

const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-body font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

export function SavingsCalculator() {
  const [step, setStep] = useState(0);
  const [segment, setSegment] = useState<Segment>("privat");
  const [selected, setSelected] = useState<string[]>([]);
  const [revenue, setRevenue] = useState("5");
  const [employees, setEmployees] = useState("5");
  const [provider, setProvider] = useState("");
  const [showResult, setShowResult] = useState(false);

  // Arriving from /privat or /erhverv (`/?segment=privat#beregner`): the
  // visitor has already said who they are, so the calculator does not ask
  // again and opens on the products step. Read once, after hydration.
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("segment");
    if (preset === "privat" || preset === "erhverv") {
      // One-time sync from the URL, not derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSegment(preset);
      setStep(1);
    }
  }, []);

  const list = c.products[segment];
  const est = useMemo(
    () => estimateSavings(segment, selected, Number(revenue) || 0, Number(employees) || 0),
    [segment, selected, revenue, employees],
  );
  const fmt = (n: number) => n.toLocaleString("da-DK");
  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  if (showResult) {
    return (
      <div className="grid gap-8 lg:grid-cols-2" data-sticky-yield="">
        <div className="glass-card flex flex-col justify-center p-8">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-success-500/10 px-3 py-1 text-caption font-semibold text-success-700">
            <Sparkle className="size-3.5" /> {c.result.badge}
          </span>
          <h3 className="mt-4 text-[1.5rem] font-bold leading-tight sm:text-[1.875rem]">
            {c.result.before}{" "}
            <span className="text-accent-700">
              {fmt(est.low)}–{fmt(est.high)} kr.
            </span>{" "}
            {c.result.after}
          </h3>
          <p className="mt-4 text-small text-ink-500">{c.result.basis(segment)}</p>
          <ul className="mt-6 space-y-2 text-small text-ink-500">
            {c.result.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setShowResult(false)}
            className={cn(button, "mt-6 w-fit px-0 text-ink-900 hover:text-accent-700")}
          >
            <ArrowLeft className="size-4" /> {c.result.edit}
          </button>
        </div>
        <LeadForm
          compact
          business={segment === "erhverv"}
          heading={c.result.formHeading}
          cta={c.result.formCta}
          idPrefix="calc"
          formSource="beregner"
          leadType={segment}
          calculator={{
            products: selected,
            revenueMio: segment === "erhverv" ? Number(revenue) || 0 : undefined,
            employees: segment === "erhverv" ? Number(employees) || 0 : undefined,
            provider: provider || undefined,
          }}
        />
      </div>
    );
  }

  return (
    <div className="glass-card p-6 sm:p-10" data-sticky-yield="">
      <div className="flex items-center justify-between text-caption font-medium text-ink-500">
        <span>{c.stepLabel(step + 1)}</span>
        <span>{c.duration}</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(((step + 1) / 3) * 100)}
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-accent-100"
      >
        <div
          className="h-full bg-accent-600 transition-transform"
          style={{ transform: `translateX(-${100 - ((step + 1) / 3) * 100}%)` }}
        />
      </div>

      <div className="mt-8 min-h-64">
        {step === 0 ? (
          <div>
            <h3 className="text-[1.5rem] font-bold">{c.step1.heading}</h3>
            <p className="mt-2 text-small text-ink-500">{c.step1.lead}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(["privat", "erhverv"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={segment === s}
                  onClick={() => {
                    setSegment(s);
                    setSelected([]);
                  }}
                  className={cn(
                    "hover-lift rounded-2xl border p-6 text-left transition-colors",
                    segment === s ? "border-accent-600 bg-accent-600/5" : "border-ink-100 bg-surface",
                  )}
                >
                  <span className="text-[1.125rem] font-semibold capitalize">{s}</span>
                  <span className="mt-1 block text-small text-ink-500">
                    {s === "privat" ? c.step1.privat : c.step1.erhverv}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div>
            <h3 className="text-[1.5rem] font-bold">{c.step2.heading}</h3>
            <p className="mt-2 text-small text-ink-500">{c.step2.lead}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {list.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(p.id)}
                    className={cn(
                      "rounded-full border px-5 py-2.5 text-small font-medium transition-all duration-200",
                      on
                        ? "shadow-cta border-accent-600 bg-accent-600 text-navy"
                        : "border-ink-100 bg-surface hover:border-accent-600/50",
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <h3 className="text-[1.5rem] font-bold">{c.step3.heading}</h3>
            <p className="mt-2 text-small text-ink-500">{c.step3.lead}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {segment === "erhverv" ? (
                <>
                  <label className="text-small font-medium">
                    {c.step3.revenue}
                    <input
                      inputMode="decimal"
                      value={revenue}
                      onChange={(e) => setRevenue(e.target.value)}
                      className="mt-1.5 block w-full rounded-xl border border-ink-100 bg-surface px-3.5 py-2.5 font-normal"
                    />
                  </label>
                  <label className="text-small font-medium">
                    {c.step3.employees}
                    <input
                      inputMode="numeric"
                      value={employees}
                      onChange={(e) => setEmployees(e.target.value)}
                      className="mt-1.5 block w-full rounded-xl border border-ink-100 bg-surface px-3.5 py-2.5 font-normal"
                    />
                  </label>
                </>
              ) : null}
              <label className="text-small font-medium sm:col-span-2">
                {c.step3.provider}
                <input
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  placeholder={c.step3.providerPlaceholder}
                  className="mt-1.5 block w-full rounded-xl border border-ink-100 bg-surface px-3.5 py-2.5 font-normal"
                />
              </label>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className={cn(button, "text-ink-900 hover:bg-surface-muted")}
        >
          <ArrowLeft className="size-4" /> {c.back}
        </button>
        {step < 2 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 1 && selected.length === 0}
            className={cn(button, "shadow-cta h-14 bg-accent-600 px-8 text-navy hover:bg-accent-hover")}
          >
            {c.next} <ArrowRight className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowResult(true)}
            className={cn(button, "shadow-cta h-14 bg-accent-600 px-8 text-navy hover:bg-accent-hover")}
          >
            {c.finish} <ArrowRight className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
