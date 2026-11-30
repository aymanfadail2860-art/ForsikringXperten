import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { serviceRoleKey, supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Request-scoped client carrying the staff member's own session. Everything
 * the CRM reads or writes goes through this client, so the database applies
 * Row Level Security and the role checks in the crm_* functions to the
 * person actually signed in.
 */
export async function getSessionClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Server Components cannot set cookies; the proxy refreshes them.
        }
      },
    },
  });
}

/**
 * Supabase Auth admin API, for creating invited accounts and one-time links.
 * Server only, and only called after the database has confirmed that the
 * caller is an active administrator. It is not used to read or change leads.
 */
export function getAuthAdmin() {
  const key = serviceRoleKey();
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  }).auth.admin;
}
