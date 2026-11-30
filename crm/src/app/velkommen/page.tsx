import Image from "next/image";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth";
import { SetPasswordForm } from "./SetPasswordForm";

export const metadata = { title: "Vælg adgangskode" };
export const dynamic = "force-dynamic";

/** After an invitation or reset link: choose a password, then go to work. */
export default async function WelcomePage() {
  const me = await getStaff();
  if (!me) redirect("/login?fejl=adgang");
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Image src="/brand/forsikringsxperten-skjold.png" alt="" width={430} height={469} className="mb-6 h-10 w-auto" />
        <h1 className="text-2xl font-bold">Velkommen{me.full_name ? `, ${me.full_name.split(" ")[0]}` : ""}</h1>
        <p className="mt-2 text-ink-600">
          Vælg en adgangskode til {me.email}. Du er oprettet som {me.role === "admin" ? "administrator" : "rådgiver"}.
        </p>
        <div className="mt-6">
          <SetPasswordForm />
        </div>
      </div>
    </main>
  );
}
