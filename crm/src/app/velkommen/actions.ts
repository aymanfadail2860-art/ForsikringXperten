"use server";

import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { dataMode } from "@/lib/env";
import { getSessionClient } from "@/lib/supabase";

export async function setPassword(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string } | null> {
  await requireStaff();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 10) return { error: "Adgangskoden skal være mindst 10 tegn." };
  if (password !== confirm) return { error: "De to adgangskoder er ikke ens." };
  if (dataMode() === "supabase") {
    const supabase = await getSessionClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: "Adgangskoden kunne ikke gemmes. Prøv en anden." };
  }
  redirect("/");
}
