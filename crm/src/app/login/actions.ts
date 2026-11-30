"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { dataMode, isConfigured } from "@/lib/env";
import { getSessionClient } from "@/lib/supabase";
import { LOCAL_COOKIE, localAdminQuery, rpc, signLocalSession } from "@/lib/db";

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

function safeNext(raw: FormDataEntryValue | null): string {
  const next = String(raw ?? "/");
  // Only same-site paths; never "//evil.example".
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Skriv din e-mail og adgangskode." };
  if (!isConfigured()) return { error: "CRM'et er ikke forbundet til databasen endnu." };
  if (dataMode() === "demo") redirect("/demo");

  if (dataMode() === "localpg") {
    // Local test mode only: emulated login against the local auth.users table.
    const rows = await localAdminQuery<{ id: string }>("select id from auth.users where lower(email) = $1", [email]);
    if (!rows[0] || password !== process.env.CRM_LOCAL_PASSWORD) {
      return { error: "Forkert e-mail eller adgangskode." };
    }
    (await cookies()).set(LOCAL_COOKIE, signLocalSession(rows[0].id), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  } else {
    const supabase = await getSessionClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    // One message for both cases, so the form cannot be used to find accounts.
    if (error) return { error: "Forkert e-mail eller adgangskode." };
  }

  // Signed in is not the same as staff. crm_me() is null for plain accounts
  // and deactivated colleagues; they are signed straight out again.
  let me: unknown = null;
  try {
    me = await rpc("crm_me");
  } catch {
    me = null;
  }
  if (!me) {
    await signOutQuietly();
    return { error: "Din konto har ikke adgang til CRM'et. Kontakt en administrator." };
  }
  redirect(safeNext(formData.get("next")));
}

async function signOutQuietly() {
  if (dataMode() === "demo") {
    const { clearDemo } = await import("@/lib/demo/session");
    await clearDemo();
    return;
  }
  if (dataMode() === "localpg") {
    (await cookies()).delete(LOCAL_COOKIE);
  } else {
    const supabase = await getSessionClient();
    await supabase.auth.signOut();
  }
}

export async function signOut(): Promise<void> {
  await signOutQuietly();
  redirect(dataMode() === "demo" ? "/demo" : "/login");
}

/** Sends a reset link. Same answer whether or not the e-mail exists. */
export async function requestReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { error: "Skriv din e-mail først." };
  if (dataMode() === "supabase" && isConfigured()) {
    const h = await headers();
    const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
    const supabase = await getSessionClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/velkommen` });
  }
  return {
    ok: true,
    message: "Hvis e-mailen hører til en medarbejder, er der sendt et link. Tjek også spam.",
  };
}
