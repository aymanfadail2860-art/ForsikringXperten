"use client";

import { useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { LeadForm } from "@/components/marketing/original/LeadForm";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Lock,
} from "@/components/marketing/original/Icons";
import {
  MAX_YEARLY_PER_LINE,
  kr,
  parseAmount,
  pristjekCopy as c,
  pristjekProducts,
  productLabel,
  scenario,
  scenarioOptions,
  yearly,
  type Period,
  type Segment,
} from "@/content/pristjek";
import {
  getPristjek,
  setPristjek,
  usePristjek,
  type PristjekState,
  type Step,
} from "@/lib/pristjek/store";
import { trackEvent } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

/**
 * Pristjekket — the calculator at the top of /, /privat and /erhverv.
 *
 *   forside:  Hvad vil du tjekke? → forsikringer → beløb → årspris → opkald
 *   segment:                         forsikringer → beløb → årspris → opkald
 *   bil-link:                                       beløb → årspris → opkald
 *
 * The result (the customer's own yearly price, and a scenario they choose)
 * is shown before any contact field. The contact step reuses the site's
 * callback form, so a lead is stored, deduplicated, consent-checked and
 * thanked exactly as everywhere else — with the calculator's answers attached.
 */

export type PristjekContext = "forside" | Segment;

type Line = {
  id: string;
  label: string;
  raw: string;
  period: Period;
  amount: number | null;
  error: string | null;
  yearly: number;
};

function linesOf(s: PristjekState, segment: Segment): Line[] {
  return s.products.map((id) => {
    const l = s.lines[id] ?? { raw: "", period: "md" as Period };
    const amount = parseAmount(l.raw);
    let error: string | null = null;
    if (l.raw.trim() && amount === null) error = c.prices.invalid;
    else if (amount !== null && yearly(amount, l.period) > MAX_YEARLY_PER_LINE)
      error = c.prices.tooHigh;
    return {
      id,
      label: productLabel(segment, id),
      raw: l.raw,
      period: l.period,
      amount: error ? null : amount,
      error,
      yearly: !error && amount !== null ? yearly(amount, l.period) : 0,
    };
  });
}

const primaryBtn =
  "shadow-cta inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-accent-600 px-6 text-body font-bold text-navy transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto sm:px-8";
const ghostBtn =
  "inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-small font-semibold text-ink-700 hover:bg-surface-muted";

export function Pristjek({
  context,
  preset,
  className,
}: {
  context: PristjekContext;
  /** Product to start with, from an ad link (`/privat?forsikring=bil`). */
  preset?: string;
  className?: string;
}) {
  const s = usePristjek();
  const pageSegment: Segment | null = context === "forside" ? null : context;
  const segment: Segment | null = pageSegment ?? s.segment;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef<Step | null>(null);
  const syncing = useRef(false);
  const mountedAt = useRef(0);
  const uid = useId();

  // Line the shared answers up with this page once, after hydration: a
  // segment page always runs its own segment, and an ad link with a product
  // opens straight on the amount for that product.
  useEffect(() => {
    // Read the stored answers, not the render's snapshot: during hydration
    // that is still the empty server state.
    const cur = getPristjek();
    const sync = { byVisitor: false };
    if (pageSegment && cur.segment !== pageSegment) {
      setPristjek(
        {
          segment: pageSegment,
          products: preset ? [preset] : [],
          lines: {},
          unknown: false,
          step: preset ? "prices" : "products",
        },
        sync,
      );
    } else if (pageSegment && preset && !cur.products.includes(preset)) {
      setPristjek(
        {
          products: [preset, ...cur.products],
          step:
            cur.step === "result" || cur.step === "contact"
              ? cur.step
              : "prices",
        },
        sync,
      );
    } else if (
      pageSegment &&
      preset &&
      (cur.step === "segment" || cur.step === "products") &&
      !cur.touched
    ) {
      setPristjek({ step: "prices" }, sync);
    } else if (pageSegment && cur.step === "segment") {
      setPristjek({ step: "products" }, sync);
    }
    syncing.current = getPristjek().step !== cur.step;
    mountedAt.current = performance.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the visitor moves between steps, move focus to the new question so
  // keyboard and screen-reader users land where the content changed.
  useEffect(() => {
    if (syncing.current || performance.now() - mountedAt.current < 800) {
      // The page lined the answers up on load (or restored them after a
      // reload): no scroll, no focus theft. Only the visitor moves the page.
      syncing.current = false;
    } else if (lastStep.current && lastStep.current !== s.step) {
      // Bring the card's top up under the header, so the new step and its
      // button fit on a phone screen (the result's button used to sit just
      // below the fold), then move focus there without a second jump.
      const card = document.getElementById("pristjek");
      const top = card?.getBoundingClientRect().top ?? 0;
      const headerBottom =
        document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const want = headerBottom + 12;
      if (card && Math.abs(top - want) > 24 && (top < 0 || top > want)) {
        // Explicit arithmetic rather than scrollIntoView: Chromium overshot
        // by ~180 px with scroll-margin on this layout.
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({
          top: window.scrollY + top - want,
          behavior: reduce ? "auto" : "smooth",
        });
      }
      headingRef.current?.focus({ preventScroll: true });
    }
    lastStep.current = s.step;
  }, [s.step]);

  const step: Step = (() => {
    if (pageSegment && s.segment !== pageSegment)
      return preset ? "prices" : "products"; // before the sync effect has run
    if (!segment) return "segment";
    if (s.step === "segment" && pageSegment) return "products";
    return s.step;
  })();

  const order: Step[] =
    context === "forside"
      ? ["segment", "products", "prices", "result"]
      : ["products", "prices", "result"];
  const n = order.indexOf(step) + 1;

  const lines = useMemo(
    () =>
      segment
        ? linesOf(
            pageSegment && s.segment !== pageSegment
              ? { ...s, products: preset ? [preset] : [], lines: {} }
              : s,
            segment,
          )
        : [],
    [s, segment, pageSegment, preset],
  );
  const known = lines.filter((l) => l.amount !== null);
  const total = known.reduce((a, l) => a + l.yearly, 0);
  const hasError = lines.some((l) => l.error);
  const missing = lines.length - known.length;
  const showUnknown = s.unknown || known.length === 0;

  const go = (next: Step, extra: Partial<PristjekState> = {}) =>
    setPristjek({ ...extra, step: next });

  const isCarOnly =
    preset === "bil" &&
    segment === "privat" &&
    lines.length === 1 &&
    lines[0]?.id === "bil";

  return (
    <section
      id="pristjek"
      aria-labelledby={`${uid}-h`}
      data-sticky-yield=""
      className={cn(
        "scroll-mt-24 rounded-[1.75rem] border border-ink-100 bg-surface p-5 shadow-[0_30px_60px_-30px_rgb(1_24_49/0.35)] sm:p-7",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-caption font-bold uppercase tracking-[0.08em] text-accent-700">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-accent-600"
          />
          {c.title}
        </p>
        {n > 0 ? (
          <p className="text-caption font-medium text-ink-500">
            {c.stepOf(n, order.length)}
          </p>
        ) : null}
      </div>
      {n > 0 ? (
        <div aria-hidden="true" className="mt-2.5 flex gap-1.5">
          {order.map((o, i) => (
            <span
              key={o}
              className={cn(
                "h-1 flex-1 rounded-full",
                i < n ? "bg-accent-600" : "bg-ink-100",
              )}
            />
          ))}
        </div>
      ) : null}

      <div className="mt-5" data-first-step="">
        {step === "segment" ? (
          <StepBlock
            headingId={`${uid}-h`}
            headingRef={headingRef}
            heading={c.segment.heading}
          >
            <div className="mt-4 grid gap-3">
              {(["privat", "erhverv"] as const).map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => {
                    trackEvent("calculator_started", {
                      lead_type: seg,
                      context,
                    });
                    go("products", {
                      segment: seg,
                      products: [],
                      lines: {},
                      unknown: false,
                    });
                  }}
                  className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border-2 border-ink-100 bg-surface px-4 py-3 text-left transition-colors hover:border-accent-600 focus-visible:border-navy"
                >
                  <span>
                    <span className="block text-[1.0625rem] font-bold text-navy">
                      {c.segment[seg].label}
                    </span>
                    <span className="block text-small text-ink-500">
                      {c.segment[seg].sub}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-accent-700 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </StepBlock>
        ) : null}

        {step === "products" && segment ? (
          <StepBlock
            headingId={`${uid}-h`}
            headingRef={headingRef}
            heading={c.products[segment].heading}
            lead={c.products[segment].lead}
          >
            <div
              role="group"
              aria-label={c.products[segment].heading}
              className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3"
            >
              {pristjekProducts[segment].map((p) => {
                const on = s.products.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    title={p.hint}
                    onClick={() =>
                      setPristjek((st) => ({
                        products: on
                          ? st.products.filter((x) => x !== p.id)
                          : [...st.products, p.id],
                      }))
                    }
                    className={cn(
                      "flex h-12 items-center justify-center gap-1.5 rounded-xl border-2 px-2 text-[0.9375rem] font-semibold transition-colors",
                      on
                        ? "border-accent-600 bg-accent-600/10 text-navy"
                        : "border-ink-100 bg-surface text-ink-700 hover:border-accent-600/50",
                    )}
                  >
                    {on ? (
                      <CircleCheck className="size-4 text-accent-700" />
                    ) : null}
                    {p.label}
                  </button>
                );
              })}
            </div>
            <Nav
              back={context === "forside" ? () => go("segment") : undefined}
              next={
                <button
                  type="button"
                  disabled={s.products.length === 0}
                  onClick={() => {
                    if (context !== "forside" && !s.touched)
                      trackEvent("calculator_started", {
                        lead_type: segment,
                        context,
                      });
                    go("prices");
                  }}
                  className={primaryBtn}
                >
                  {c.products.next} <ArrowRight className="size-4" />
                </button>
              }
              hint={s.products.length === 0 ? c.products.none : undefined}
            />
          </StepBlock>
        ) : null}

        {step === "prices" && segment ? (
          <StepBlock
            headingId={`${uid}-h`}
            headingRef={headingRef}
            heading={
              isCarOnly ? c.prices.carHeading : c.prices[segment].heading
            }
            lead={isCarOnly ? undefined : c.prices[segment].lead}
          >
            <PriceLines lines={lines} uid={uid} />
            <TotalLine total={total} visible={known.length > 0} />
            <Nav
              back={() => go("products")}
              next={
                <button
                  type="button"
                  disabled={known.length === 0 || hasError}
                  onClick={() => {
                    trackEvent("calculator_completed", {
                      lead_type: segment,
                      products: lines.length,
                      known: known.length,
                    });
                    go("result", { unknown: false });
                  }}
                  className={primaryBtn}
                >
                  {c.prices.next} <ArrowRight className="size-4" />
                </button>
              }
              secondary={
                <button
                  type="button"
                  onClick={() => go("result", { unknown: true })}
                  className="text-small font-semibold text-navy underline underline-offset-4 hover:text-accent-700"
                >
                  {c.prices.unknown}
                </button>
              }
              hint={
                known.length === 0 && !hasError ? c.prices.needOne : undefined
              }
            />
            <Where />
            <p className="mt-4 flex items-start gap-1.5 text-caption text-ink-500">
              <Lock className="mt-0.5 size-3.5 shrink-0" /> {c.prices.privacy}
            </p>
          </StepBlock>
        ) : null}

        {step === "result" && segment && !showUnknown ? (
          <Result
            segment={segment}
            lines={lines}
            total={total}
            missing={missing}
            uid={uid}
            headingRef={headingRef}
            pct={s.pct}
          />
        ) : null}

        {step === "result" && segment && showUnknown ? (
          <StepBlock
            headingId={`${uid}-h`}
            headingRef={headingRef}
            heading={c.unknown.heading}
            lead={c.unknown.lead}
          >
            <ul className="mt-3 space-y-2 text-small text-ink-700">
              {c.prices.where.map((w) => (
                <li key={w} className="flex gap-2">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-accent-700" />{" "}
                  {w}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => go("contact")}
                className={primaryBtn}
              >
                {c.unknown.cta} <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => go("prices", { unknown: false })}
                className={ghostBtn}
              >
                {c.unknown.back}
              </button>
            </div>
          </StepBlock>
        ) : null}

        {step === "contact" && segment ? (
          <div>
            <h2
              id={`${uid}-h`}
              ref={headingRef}
              tabIndex={-1}
              className="text-[1.375rem] font-extrabold leading-tight tracking-[-0.02em] text-navy outline-none"
            >
              {c.contact.heading[segment]}
            </h2>
            <Summary
              segment={segment}
              lines={known}
              products={lines.map((l) => l.label)}
              total={total}
              onEdit={() =>
                go(showUnknown ? "prices" : "result", { unknown: false })
              }
            />
            <div className="mt-4">
              <LeadForm
                compact
                bare
                business={segment === "erhverv"}
                heading=""
                lead={c.contact.lead[segment]}
                cta={c.contact.cta}
                idPrefix={`pt-${context}`}
                formSource="beregner"
                leadType={segment}
                calculator={{
                  products: s.products,
                  prices: known.map((l) => ({
                    product: l.id,
                    amount: l.amount!,
                    period: l.period,
                  })),
                  unknownPrice: showUnknown,
                  totalYearly: showUnknown ? undefined : total,
                  scenarioPct: showUnknown ? undefined : s.pct,
                }}
                onDone={() => setPristjek({ step: "done" })}
              />
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={() => go("result")}
                className={ghostBtn}
              >
                <ArrowLeft className="size-4" /> {c.back}
              </button>
            </div>
          </div>
        ) : null}

        {step === "done" && segment ? (
          <div role="status">
            <h2
              id={`${uid}-h`}
              ref={headingRef}
              tabIndex={-1}
              className="text-[1.375rem] font-extrabold leading-tight text-navy outline-none"
            >
              Tak – vi har modtaget din henvendelse
            </h2>
            <p className="mt-2 text-body text-ink-700">
              En rådgiver fra ForsikringsXperten ringer{" "}
              {segment === "erhverv" ? "jer" : "dig"} op og gennemgår pris,
              selvrisiko og dækning. {segment === "erhverv" ? "I" : "Du"}{" "}
              bestemmer selv, om {segment === "erhverv" ? "I" : "du"} vil ændre
              noget.
            </p>
            {total > 0 ? (
              <p className="mt-3 text-small text-ink-500">
                Din årspris i pristjekket: {kr(total)}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function StepBlock({
  heading,
  lead,
  headingId,
  headingRef,
  children,
}: {
  heading: string;
  lead?: string;
  headingId: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  children: ReactNode;
}) {
  return (
    <div>
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-[1.375rem] font-extrabold leading-tight tracking-[-0.02em] text-navy outline-none sm:text-[1.5rem]"
      >
        {heading}
      </h2>
      {lead ? <p className="mt-1.5 text-small text-ink-500">{lead}</p> : null}
      {children}
    </div>
  );
}

function Nav({
  back,
  next,
  secondary,
  hint,
}: {
  back?: () => void;
  next: ReactNode;
  secondary?: ReactNode;
  hint?: string;
}) {
  return (
    <div className="mt-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {next}
        {secondary ? (
          <div className="text-center sm:text-left">{secondary}</div>
        ) : null}
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        {back ? (
          <button type="button" onClick={back} className={ghostBtn}>
            <ArrowLeft className="size-4" /> {c.back}
          </button>
        ) : (
          <span />
        )}
        {hint ? (
          <p className="text-right text-caption text-ink-500">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}

function PriceLines({
  lines,
  uid,
  compact = false,
}: {
  lines: Line[];
  uid: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("space-y-3", compact ? "mt-3" : "mt-4")}>
      {lines.map((l) => {
        const inputId = `${uid}-amt-${l.id}`;
        const errId = `${inputId}-err`;
        return (
          <div key={l.id}>
            <label
              htmlFor={inputId}
              className="text-small font-semibold text-navy"
            >
              {l.label}
            </label>
            <div className="mt-1 flex gap-2">
              <div className="relative flex-1">
                <input
                  id={inputId}
                  inputMode="numeric"
                  autoComplete="off"
                  enterKeyHint="done"
                  placeholder="fx 850"
                  value={l.raw}
                  aria-invalid={l.error ? true : undefined}
                  aria-describedby={l.error ? errId : undefined}
                  onChange={(e) => {
                    const raw = e.target.value.slice(0, 12);
                    setPristjek((st) => ({
                      lines: {
                        ...st.lines,
                        [l.id]: { raw, period: st.lines[l.id]?.period ?? "md" },
                      },
                    }));
                  }}
                  className={cn(
                    "block h-12 w-full rounded-xl border-2 bg-surface pl-3.5 pr-10 text-[1.0625rem] font-semibold text-navy tnum placeholder:font-normal placeholder:text-ink-400 focus:border-navy focus:outline-none",
                    l.error ? "border-danger-500" : "border-ink-100",
                  )}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-small font-medium text-ink-500"
                >
                  kr.
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label={`Hvor ofte betaler du for ${l.label.toLowerCase()}?`}
                className="grid shrink-0 grid-cols-2 rounded-xl border-2 border-ink-100 p-0.5"
              >
                {(["md", "aar"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={l.period === p}
                    onClick={() =>
                      setPristjek((st) => ({
                        lines: {
                          ...st.lines,
                          [l.id]: { raw: st.lines[l.id]?.raw ?? "", period: p },
                        },
                      }))
                    }
                    className={cn(
                      "h-10 rounded-[0.6rem] px-2.5 text-caption font-bold transition-colors sm:px-3",
                      l.period === p
                        ? "bg-navy text-white"
                        : "text-ink-600 hover:bg-surface-muted",
                    )}
                  >
                    {p === "md" ? c.prices.perMonth : c.prices.perYear}
                  </button>
                ))}
              </div>
            </div>
            {l.error ? (
              <p
                id={errId}
                className="mt-1 text-caption font-medium text-danger-700"
              >
                {l.error}
              </p>
            ) : l.amount !== null && l.period === "md" ? (
              <p className="mt-1 text-caption text-ink-500">
                = {kr(l.yearly)} om året
              </p>
            ) : null}
          </div>
        );
      })}
      {lines.some((l) => l.period === "md" && l.amount !== null) ? (
        <p className="text-caption text-ink-500">{c.prices.monthlyNote}</p>
      ) : null}
    </div>
  );
}

function TotalLine({ total, visible }: { total: number; visible: boolean }) {
  return (
    <p
      aria-live="polite"
      className={cn(
        "mt-4 flex items-baseline justify-between rounded-xl bg-surface-muted px-4 py-3",
        !visible && "sr-only",
      )}
    >
      <span className="text-small font-semibold text-ink-700">
        {c.prices.totalLabel}
      </span>
      <span className="text-[1.25rem] font-extrabold text-navy tnum">
        {visible ? kr(total) : "–"}
      </span>
    </p>
  );
}

function Where() {
  return (
    <details className="group mt-3 rounded-xl border border-ink-100 px-4 py-3 text-small">
      <summary className="cursor-pointer list-none font-semibold text-navy marker:hidden">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-full bg-sky-soft text-caption font-bold"
          >
            ?
          </span>
          {c.prices.whereTitle}
        </span>
      </summary>
      <ul className="mt-2 space-y-1.5 text-ink-600">
        {c.prices.where.map((w) => (
          <li key={w}>· {w}</li>
        ))}
      </ul>
    </details>
  );
}

function Result({
  segment,
  lines,
  total,
  missing,
  uid,
  headingRef,
  pct,
}: {
  segment: Segment;
  lines: Line[];
  total: number;
  missing: number;
  uid: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  pct: number;
}) {
  const sc = scenario(total, pct);
  const known = lines.filter((l) => l.amount !== null);
  return (
    <div>
      <p className="text-caption font-bold uppercase tracking-[0.08em] text-ink-500">
        {c.result.eyebrow}
      </p>
      <h2
        id={`${uid}-h`}
        ref={headingRef}
        tabIndex={-1}
        aria-live="polite"
        className="mt-1 outline-none"
      >
        <span className="block text-small font-semibold text-ink-700">
          {c.result.youPay[segment]}
        </span>
        <span className="block text-[2.5rem] font-extrabold leading-none tracking-[-0.03em] text-navy tnum sm:text-[3rem]">
          {kr(total)}
        </span>
        <span className="mt-1 block text-small font-semibold text-ink-700">
          {c.result.perYear} {c.result.forProducts}{" "}
          {known.map((l) => l.label.toLowerCase()).join(", ")}
        </span>
      </h2>
      {missing > 0 ? (
        <p className="mt-1 text-caption text-ink-500">
          {c.result.missing(missing)}
        </p>
      ) : null}

      <div className="mt-4 rounded-2xl border-2 border-dashed border-accent-600/40 bg-accent-600/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-caption font-bold uppercase tracking-[0.08em] text-accent-700">
            {c.result.scenarioTitle}
          </p>
          <div
            role="radiogroup"
            aria-label={c.result.scenarioLead}
            className="flex gap-1"
          >
            {scenarioOptions.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={pct === p}
                onClick={() => setPristjek({ pct: p })}
                className={cn(
                  "h-9 rounded-full px-3 text-caption font-bold",
                  pct === p
                    ? "bg-navy text-white"
                    : "border border-ink-200 bg-surface text-ink-700",
                )}
              >
                {p} %
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-small text-ink-700">
          {c.result.scenarioLine(pct)}
        </p>
        <p
          aria-live="polite"
          className="text-[1.0625rem] font-bold text-accent-800 tnum"
        >
          {c.result.scenarioPer(kr(sc.lowerYearly), kr(sc.lowerMonthly))}
        </p>
        <p className="mt-2 text-caption text-ink-600">
          {c.result.scenarioNote[segment]}
        </p>
      </div>

      {/* The next action sits right under the number (second-round fix:
          on a phone it used to be two screens further down). */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setPristjek({ step: "contact" })}
          className={primaryBtn}
        >
          {c.result.cta} <ArrowRight className="size-4" />
        </button>
      </div>

      <div className="mt-5">
        <p className="text-small font-bold text-navy">
          {c.result.advisorTitle}
        </p>
        <ul className="mt-2 space-y-1.5 text-small text-ink-700">
          {c.result.advisor[segment].map((a) => (
            <li key={a} className="flex gap-2">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-accent-700" />{" "}
              {a}
            </li>
          ))}
        </ul>
      </div>

      <details className="mt-4 rounded-xl border border-ink-100 px-4 py-3 text-small">
        <summary className="cursor-pointer font-semibold text-navy">
          {c.result.howTitle}
        </summary>
        <ul className="mt-2 space-y-1 text-ink-600 tnum">
          {known.map((l) =>
            l.period === "md" ? (
              <li key={l.id}>
                {c.result.howMonthly(l.label, kr(l.amount!), kr(l.yearly))}
              </li>
            ) : (
              <li key={l.id}>{c.result.howYearly(l.label, kr(l.amount!))}</li>
            ),
          )}
          <li className="font-semibold text-ink-800">
            I alt: {kr(total)} om året
          </li>
        </ul>
      </details>

      <details className="mt-2 rounded-xl border border-ink-100 px-4 py-3 text-small">
        <summary className="cursor-pointer font-semibold text-navy">
          {c.result.edit}
        </summary>
        <PriceLines lines={lines} uid={`${uid}-r`} compact />
      </details>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setPristjek({ step: "prices" })}
          className={ghostBtn}
        >
          <ArrowLeft className="size-4" /> {c.back}
        </button>
      </div>
    </div>
  );
}

function Summary({
  segment,
  lines,
  products,
  total,
  onEdit,
}: {
  segment: Segment;
  lines: Line[];
  products: string[];
  total: number;
  onEdit: () => void;
}) {
  return (
    <div className="mt-3 rounded-xl bg-surface-muted px-4 py-3 text-small">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-ink-700">{c.contact.summaryTitle}</p>
        <button
          type="button"
          onClick={onEdit}
          className="font-semibold text-navy underline underline-offset-4"
        >
          {c.contact.edit}
        </button>
      </div>
      {lines.length ? (
        <p className="mt-1 text-ink-700 tnum">
          {lines
            .map(
              (l) =>
                `${l.label} ${kr(l.amount!)} ${l.period === "md" ? "pr. md." : "pr. år"}`,
            )
            .join(" · ")}{" "}
          — i alt {kr(total)} om året
        </p>
      ) : (
        <p className="mt-1 text-ink-700">
          {products.length
            ? products.join(", ")
            : segment === "erhverv"
              ? "Virksomhedens forsikringer"
              : "Dine forsikringer"}{" "}
          – {c.contact.noAmounts.toLowerCase()}
        </p>
      )}
    </div>
  );
}
