import { PristjekCta } from "./PristjekCta";

/**
 * A worked example that teaches the one detail people overlook: the yearly
 * price and the selvrisiko belong together. Made-up figures, labelled as an
 * example — it demonstrates what the advisor looks at, it is not a customer
 * result or an offer.
 */
const fmt = (n: number) => `${n.toLocaleString("da-DK")} kr.`;

type Deal = { name: string; yearly: number; excess: number };

export function ExampleCompare({
  heading,
  lead,
  subject,
  a,
  b,
  claim,
  takeaway,
  tone = "du",
}: {
  heading: string;
  lead: string;
  /** e.g. "samme bil" */
  subject: string;
  a: Deal;
  b: Deal;
  /** Size of the example claim, kroner. */
  claim: number;
  takeaway: string;
  tone?: "du" | "I";
}) {
  const diff = a.yearly - b.yearly;
  const extraExcess = b.excess - a.excess;
  const years = Math.round((extraExcess / diff) * 10) / 10;
  return (
    <section aria-labelledby="eksempel-h" className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-content px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-caption font-bold uppercase tracking-[0.08em] text-accent-700">Eksempel – tænkte tal</p>
            <h2 id="eksempel-h" className="mt-3 text-[1.875rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[2.25rem]">
              {heading}
            </h2>
            <p className="mt-4 text-body text-ink-600">{lead}</p>
            <p className="mt-4 text-body font-semibold text-navy">{takeaway}</p>
            <div className="mt-7 hidden lg:block">
              <PristjekCta location="example" />
            </div>
          </div>

          <figure className="rounded-[1.5rem] border border-ink-100 bg-surface p-5 shadow-[0_24px_48px_-28px_rgb(1_24_49/0.35)] sm:p-7">
            <figcaption className="text-small font-semibold text-ink-600">To aftaler, {subject}</figcaption>
            <table className="mt-4 w-full text-left tnum">
              <thead>
                <tr className="text-caption uppercase tracking-[0.06em] text-ink-500">
                  <th scope="col" className="pb-2 font-semibold">
                    <span className="sr-only">Aftale</span>
                  </th>
                  <th scope="col" className="pb-2 text-right font-semibold">
                    Pris pr. år
                  </th>
                  <th scope="col" className="pb-2 text-right font-semibold">
                    Selvrisiko
                  </th>
                </tr>
              </thead>
              <tbody className="text-[1.0625rem]">
                {[a, b].map((d) => (
                  <tr key={d.name} className="border-t border-ink-100">
                    <th scope="row" className="py-3 font-bold text-navy">
                      {d.name}
                    </th>
                    <td className="py-3 text-right font-semibold text-ink-800">{fmt(d.yearly)}</td>
                    <td className="py-3 text-right font-semibold text-ink-800">{fmt(d.excess)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-accent-600/10 p-4">
                <p className="text-caption font-semibold text-ink-600">{b.name} er billigere</p>
                <p className="mt-1 text-[1.25rem] font-extrabold text-accent-700">{fmt(diff)} om året</p>
              </div>
              <div className="rounded-xl bg-danger-50 p-4">
                <p className="text-caption font-semibold text-ink-600">Ved én skade på {fmt(claim)}</p>
                <p className="mt-1 text-[1.25rem] font-extrabold text-danger-700">{fmt(extraExcess)} mere selv</p>
              </div>
            </div>
            <p className="mt-4 text-small text-ink-600">
              {b.name} er kun billigst, hvis {tone === "du" ? "du" : "I"} kan gå ca. {years.toLocaleString("da-DK")} år uden en skade. Den regning
              hører med, når prisen sammenlignes.
            </p>
          </figure>
        </div>
        <div className="mt-8 lg:hidden">
          <PristjekCta location="example" className="w-full" />
        </div>
      </div>
    </section>
  );
}
