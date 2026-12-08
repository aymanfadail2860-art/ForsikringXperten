import { PristjekHero } from "@/components/pristjek/PristjekHero";
import { ExampleCompare } from "@/components/pristjek/ExampleCompare";
import { Faq } from "@/components/pristjek/Faq";
import { PristjekCta } from "@/components/pristjek/PristjekCta";
import { Callback, CheckList, LinkList, Method, PristjekBand } from "@/components/pristjek/Sections";
import { erhvervSideCopy, faqErhverv, faqPrivat, privatSideCopy } from "@/content/sider";

/**
 * /privat and /erhverv — standalone landing pages for ads, rebuilt 2026-12-08
 * around the pristjek. The segment is known, so the calculator opens on the
 * next real question (which insurances). `/privat?forsikring=bil` opens
 * straight on the car amount, with a car headline, for the car ad.
 */

const callbackLink = (label: string) => (
  <a href="#ring-op" className="text-small font-semibold text-navy underline underline-offset-4 hover:text-accent-700">
    {label}
  </a>
);

export function PrivatPage({ preset }: { preset?: "bil" }) {
  const c = privatSideCopy;
  const car = preset === "bil";
  return (
    <>
      <PristjekHero
        eyebrow={car ? c.car.eyebrow : c.eyebrow}
        headline={car ? c.car.headline : c.headline}
        story={<p>{car ? c.car.story : c.story}</p>}
        steps={c.steps}
        reassurance={c.reassurance}
        context="privat"
        preset={preset}
        secondary={callbackLink("Vil du hellere bare ringes op?")}
      />

      <ExampleCompare {...c.example} />

      <CheckList id="tjek-h" heading={c.checks.heading} items={c.checks.items.map((text) => ({ text }))} location="segment_offer" tone="muted" />

      <LinkList
        id="produkter-h"
        heading={c.products.heading}
        items={c.products.items.map((p) => ({ href: `/privat/${p.slug}`, name: p.name, text: p.text }))}
      />

      <Faq heading={c.faqHeading} items={faqPrivat} />
      <div className="mx-auto -mt-6 w-full max-w-content px-4 pb-16 sm:px-6">
        <PristjekCta location="faq" className="w-full sm:w-auto" />
      </div>

      <Callback heading={c.callback.heading} lead={c.callback.lead} idPrefix="privat" formSource="ring_op_privat" leadType="privat" />

      <PristjekBand title={c.band.title} text={c.band.text} />
    </>
  );
}

export function ErhvervPage() {
  const c = erhvervSideCopy;
  return (
    <>
      <PristjekHero
        eyebrow={c.eyebrow}
        headline={c.headline}
        story={<p>{c.story}</p>}
        steps={c.steps}
        reassurance={c.reassurance}
        context="erhverv"
        secondary={callbackLink("Vil I hellere bare ringes op?")}
      />

      <CheckList id="drift-h" heading={c.changes.heading} lead={c.changes.lead} items={c.changes.items} location="segment_offer" tone="muted" />

      <ExampleCompare {...c.example} tone="I" />

      <Method id="metode-h" heading={c.method.heading} steps={c.method.steps} location="process" />

      <LinkList
        id="brancher-h"
        heading={c.industries.heading}
        items={c.industries.items.map((i) => ({ href: `/brancher/${i.slug}`, name: i.name, text: i.q }))}
      />

      <Faq heading={c.faqHeading} items={faqErhverv} />
      <div className="mx-auto -mt-6 w-full max-w-content px-4 pb-16 sm:px-6">
        <PristjekCta location="faq" className="w-full sm:w-auto" />
      </div>

      <Callback heading={c.callback.heading} lead={c.callback.lead} idPrefix="erhverv" formSource="ring_op_erhverv" leadType="erhverv" />

      <PristjekBand title={c.band.title} text={c.band.text} callbackLabel="Bliv hellere ringet op" />
    </>
  );
}
