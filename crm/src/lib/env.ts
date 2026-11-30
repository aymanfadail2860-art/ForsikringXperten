/**
 * CRM configuration.
 *
 * Supabase (normal operation, including every Vercel deployment):
 *   NEXT_PUBLIC_SUPABASE_URL        the project URL (public)
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY   the public anon key (public)
 *   SUPABASE_SERVICE_ROLE_KEY       server only; used for ONE thing: creating
 *                                   invited staff accounts and their links
 *                                   (Supabase Auth admin API). Never sent to
 *                                   the browser, never used to read leads.
 *
 * Demo mode (a separate, public Vercel project with fictitious data):
 *   CRM_DATA_MODE=demo              an in-memory Postgres with the same
 *                                   migrations and fictitious people; no
 *                                   Supabase, no real leads, no logins. Each
 *                                   visitor's changes live in their browser.
 *
 * Local test mode (never on Vercel):
 *   CRM_DATA_MODE=localpg           talk straight to a local Postgres that has
 *                                   the same migrations, with the same role
 *                                   switch PostgREST does. Login is emulated.
 *   CRM_LOCAL_DATABASE_URL, CRM_LOCAL_PASSWORD, CRM_LOCAL_SECRET
 */

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export type DataMode = "supabase" | "localpg" | "demo";

export function dataMode(): DataMode {
  if (process.env.CRM_DATA_MODE === "demo") {
    // The demo must never sit next to real data: refuse to start if this
    // deployment also holds keys to the real database.
    if (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_URL) {
      throw new Error("CRM_DATA_MODE=demo must not be combined with Supabase settings");
    }
    return "demo";
  }
  if (process.env.CRM_DATA_MODE === "localpg") {
    // A deployed CRM must never run on the emulated login.
    if (process.env.VERCEL) throw new Error("CRM_DATA_MODE=localpg is not allowed on Vercel");
    return "localpg";
  }
  return "supabase";
}

export function isConfigured(): boolean {
  if (dataMode() === "demo") return true;
  if (dataMode() === "localpg") {
    return Boolean(process.env.CRM_LOCAL_DATABASE_URL && process.env.CRM_LOCAL_SECRET);
  }
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function serviceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
}
