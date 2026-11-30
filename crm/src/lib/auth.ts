import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { rpc } from "./db";
import { isConfigured } from "./env";
import type { Staff } from "./types";

/**
 * Who is using the CRM right now.
 *
 * Being signed in is not enough. The database function crm_me() returns the
 * caller only if they have an ACTIVE row in admin_users; a plain account, a
 * deactivated colleague or an expired session gets null. It is asked on every
 * request, so deactivating someone takes effect on their next click, even
 * with a session that is still open.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!isConfigured()) return null;
  try {
    const me = await rpc<Staff | null>("crm_me");
    return me && (me.role === "admin" || me.role === "advisor") ? me : null;
  } catch {
    return null;
  }
});

export async function requireStaff(): Promise<Staff> {
  const me = await getStaff();
  if (!me) redirect("/login?fejl=adgang");
  return me;
}

export async function requireAdmin(): Promise<Staff> {
  const me = await requireStaff();
  if (me.role !== "admin") redirect("/?fejl=kun-admin");
  return me;
}
