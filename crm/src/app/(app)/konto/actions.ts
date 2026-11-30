"use server";

import { requireStaff } from "@/lib/auth";
import { dataMode } from "@/lib/env";
import { getSessionClient } from "@/lib/supabase";

export async function changePassword(
  _prev: { ok?: boolean; error?: string } | null,
  formData: FormData,
): Promise<{ ok?: boolean; error?: string }> {
  await requireStaff();
  if (dataMode() !== "supabase") return { error: "Ikke tilgængeligt i denne tilstand." };
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 10) return { error: "Adgangskoden skal være mindst 10 tegn." };
  if (password !== confirm) return { error: "De to adgangskoder er ikke ens." };
  const supabase = await getSessionClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Adgangskoden kunne ikke gemmes. Prøv en anden." };
  return { ok: true };
}
