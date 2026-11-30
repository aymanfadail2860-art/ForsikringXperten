import { requireStaff } from "@/lib/auth";
import { dataMode } from "@/lib/env";
import { PageHeader } from "@/components/ui";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const metadata = { title: "Min konto" };
export const dynamic = "force-dynamic";

/** Change one's own password while signed in. No e-mail link needed. */
export default async function AccountPage() {
  const me = await requireStaff();
  return (
    <>
      <PageHeader title="Min konto" sub={`${me.full_name ?? me.email} · ${me.role === "admin" ? "Administrator" : "Rådgiver"}`} />
      <section className="panel max-w-md p-4 sm:p-5">
        <h2 className="mb-4 text-lg font-bold">Skift adgangskode</h2>
        {dataMode() === "demo" ? (
          <p className="text-ink-600">Ikke tilgængeligt i demotilstand.</p>
        ) : (
          <ChangePasswordForm />
        )}
      </section>
    </>
  );
}
