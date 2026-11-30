import Image from "next/image";
import { notFound } from "next/navigation";
import { dataMode } from "@/lib/env";
import { openDemo } from "./actions";

export const metadata = { title: "Demo" };
export const dynamic = "force-dynamic";

/** The public way into the demo. Exists only in a demo deployment. */
export default function DemoPage() {
  if (dataMode() !== "demo") notFound();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl bg-white">
            <Image src="/brand/forsikringsxperten-skjold.png" alt="" width={430} height={469} className="h-8 w-auto" priority />
          </span>
          <div>
            <p className="text-lg font-bold leading-tight">ForsikringsXperten CRM</p>
            <p className="mt-1 inline-block rounded-md bg-today-bg px-2 py-0.5 text-sm font-bold text-today">Demotilstand</p>
          </div>
        </div>
        <h1 className="text-3xl font-bold leading-tight">Prøv en rådgivers arbejdsdag</h1>
        <p className="mt-4 text-ink-200">
          Du er rådgiveren Mette Holm. Tag et nyt lead fra den fælles kø, skriv en note, planlæg et opkald og marker et
          tilbud som vundet.
        </p>
        <ul className="mt-4 space-y-1.5 text-sm text-ink-200">
          <li>Alle kunder og kolleger er fiktive. Der er ingen rigtige leads her.</li>
          <li>Dine ændringer gemmes kun i denne browser og kan nulstilles når som helst.</li>
          <li>Andre, der åbner demoen, ser ikke dine ændringer.</li>
        </ul>
        <form action={openDemo} className="mt-8 space-y-3">
          <button name="as" value="advisor" className="btn btn-go w-full text-base">
            Åbn demo
          </button>
          <button name="as" value="admin" className="w-full text-sm font-semibold text-ink-200 underline-offset-4 hover:text-white hover:underline">
            Eller se den som administrator
          </button>
        </form>
      </div>
    </main>
  );
}
