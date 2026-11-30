/**
 * Supabase environment access for the website.
 *
 * The site must build and render without Supabase configured — marketing pages
 * do not depend on it. Only lead intake needs the database, and it fails with
 * a message that says what is missing.
 *
 * The website needs the public values only. It has no service-role key: lead
 * intake goes through the `submit_lead` database function, and the CRM is a
 * separate app (crm/).
 */

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when the public credentials are present. */
export const isSupabasePublicConfigured = Boolean(supabaseUrl && supabaseAnonKey);
