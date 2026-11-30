-- Hardening after Supabase's security advisor (2026-11-30).
--
-- * Fixed search_path on the helper functions that lacked one.
-- * is_active_admin(): no reason for the anonymous role to call it.
-- * submit_lead() / record_funnel_event(): open to `anon` on purpose (that is
--   the website's intake); signed-in accounts have no use for them.
--
-- The remaining advisor notes are intentional: every crm_* function is
-- SECURITY DEFINER *and* checks the caller's staff role itself (see 0005).
alter function set_updated_at() set search_path = public;
alter function set_status_changed_at() set search_path = public;
alter function crm_status_rank(lead_status) set search_path = public;
alter function crm_channel(text, text, text, text) set search_path = public;
alter function crm_dk_day_start(integer) set search_path = public;

revoke execute on function is_active_admin() from anon, public;
revoke execute on function submit_lead(jsonb) from authenticated;
revoke execute on function record_funnel_event(jsonb) from authenticated;
