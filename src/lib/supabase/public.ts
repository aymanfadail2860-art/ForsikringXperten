import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "./env";

/**
 * The website's database client.
 *
 * Uses the public anon key — the same key a browser could hold — on purpose.
 * With it the site can call exactly two database functions, `submit_lead` and
 * `record_funnel_event`, and nothing else: it cannot read a lead, not even
 * the one it just sent. Everything the CRM does happens in the separate CRM
 * app under the staff member's own login (see crm/).
 */
let cached: SupabaseClient | null = null;

export function isIntakeConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getIntakeClient(): SupabaseClient {
  if (!isIntakeConfigured()) {
    throw new Error(
      "Supabase er ikke konfigureret. Sæt NEXT_PUBLIC_SUPABASE_URL og NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  cached ??= createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { "x-application-name": "forsikringxperten-site" } },
  });
  return cached;
}
