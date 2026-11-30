import Image from "next/image";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Log ind" };

const NOTICES: Record<string, string> = {
  adgang: "Du skal være logget ind som aktiv medarbejder for at bruge CRM'et.",
  link: "Linket er udløbet eller allerede brugt. Bed en administrator om et nyt.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <section className="hidden flex-col justify-between bg-navy p-12 text-white lg:flex">
        <span className="grid size-16 place-items-center rounded-xl bg-white">
          <Image src="/brand/forsikringsxperten-skjold.png" alt="" width={430} height={469} className="h-11 w-auto" priority />
        </span>
        <div className="max-w-sm">
          <p className="text-3xl font-bold leading-tight">Hvem skal vi ringe til i dag?</p>
          <p className="mt-4 text-ink-200">
            Det interne CRM for ForsikringsXpertens rådgivere. Kun for medarbejdere med en aktiv konto.
          </p>
        </div>
        <p className="text-sm text-ink-300">Kunder har ingen adgang her. Hjemmesiden ligger på forsikringsxperten.dk.</p>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3">
            <Image src="/brand/forsikringsxperten-skjold.png" alt="" width={430} height={469} className="h-10 w-auto" />
            <div>
              <Image src="/brand/forsikringsxperten-ordmaerke.png" alt="ForsikringsXperten" width={960} height={119} className="h-4 w-auto" />
              <p className="mt-1 text-sm font-semibold text-ink-500">CRM for rådgivere</p>
            </div>
          </div>
          <h1 className="mb-6 text-2xl font-bold">Log ind</h1>
          <LoginForm next={next} notice={sp.fejl ? (NOTICES[sp.fejl] ?? null) : null} />
        </div>
      </section>
    </main>
  );
}
