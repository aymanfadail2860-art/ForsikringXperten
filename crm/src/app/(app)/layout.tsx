import Image from "next/image";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Nav, MobileTabs } from "@/components/Nav";
import { signOut } from "../login/actions";
import { dataMode } from "@/lib/env";
import { DemoBar } from "@/components/DemoBar";

/**
 * Every page inside (app) requires an active staff member. The check runs on
 * every request (requireStaff → crm_me in the database).
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  const name = me.full_name ?? me.email;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-navy px-3 py-5 text-white lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
          <span className="grid size-10 place-items-center rounded-lg bg-white">
            <Image src="/brand/forsikringsxperten-skjold.png" alt="" width={430} height={469} className="h-7 w-auto" priority />
          </span>
          <span className="leading-tight">
            <span className="block text-[0.9375rem] font-bold tracking-tight">ForsikringsXperten</span>
            <span className="block text-xs font-medium text-ink-300">CRM</span>
          </span>
        </Link>
        <Nav isAdmin={me.role === "admin"} />
        <div className="mt-auto border-t border-white/10 px-2 pt-4">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="text-xs text-ink-300">{me.role === "admin" ? "Administrator" : "Rådgiver"}</p>
          <Link href="/konto" className="mt-3 block text-sm font-semibold text-ink-200 underline-offset-4 hover:text-white hover:underline">
            Skift adgangskode
          </Link>
          <form action={signOut}>
            <button className="mt-3 text-sm font-semibold text-ink-200 underline-offset-4 hover:text-white hover:underline">
              Log ud
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col pb-20 lg:pb-0">
        {dataMode() === "demo" ? <DemoBar role={me.role} /> : null}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-navy px-4 text-white lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-md bg-white">
              <Image src="/brand/forsikringsxperten-skjold.png" alt="" width={430} height={469} className="h-5 w-auto" priority />
            </span>
            <span className="text-[0.9375rem] font-bold tracking-tight">ForsikringsXperten CRM</span>
          </Link>
          <form action={signOut} className="flex items-center gap-3">
            <Link href="/konto" className="max-w-[9rem] truncate text-sm text-ink-200 underline-offset-4 hover:underline">{name}</Link>
            <button className="text-sm font-semibold text-white underline-offset-4 hover:underline">Log ud</button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 lg:px-8 lg:py-8">{children}</main>
      </div>

      <MobileTabs isAdmin={me.role === "admin"} />
    </div>
  );
}
