-- ============================================================================
-- Lead-CRM: ownership, activities, reporting and a locked-down intake.
--
-- Additive: no table, column or row is dropped. Existing leads keep every
-- value; new columns are nullable or have defaults.
--
-- Access model after this migration
--
--   anon (the public anon key, i.e. anybody):
--     - no table access at all (unchanged from 0002)
--     - may call submit_lead() and record_funnel_event(). Both accept only a
--       whitelist of customer-facing fields; status, owner, notes, roles and
--       every other internal field are not even read from the payload.
--
--   authenticated without an active admin_users row:
--     - nothing. Every policy and every crm_* function checks the row, on
--       every call, so deactivating a person cuts off a live session too.
--
--   advisor:
--     - reads full lead data, notes, events and meetings for leads assigned
--       to them; sees unassigned leads only through crm_queue(), which
--       returns a minimum of fields (no phone, no e-mail, no notes)
--     - claims a lead atomically with crm_claim_lead()
--
--   admin:
--     - reads everything, assigns and reassigns, manages staff, runs reports
--
--   All writes from the CRM go through SECURITY DEFINER functions that check
--   the caller first. The `authenticated` role has SELECT only on CRM tables,
--   so a policy mistake cannot turn into a write path.
-- ============================================================================

-- --------------------------------------------------------------------------
-- New columns
-- --------------------------------------------------------------------------
alter table leads
  -- Fictitious leads (e-mail on example.com / .invalid, or seeded demo data).
  -- Shown with a DEMO marker and left out of reports by default.
  add column if not exists is_demo boolean not null default false,
  -- The customer's own answers that have no column of their own.
  add column if not exists form_answers jsonb not null default '{}'::jsonb,
  -- What the savings calculator showed. An estimate, never an offer.
  add column if not exists calculator_estimate jsonb,
  -- The agreed next action, e.g. "Ring fredag kl. 10 — vil tale med sin mand først".
  add column if not exists next_action text,
  add column if not exists claimed_at timestamptz,
  -- Milestones: the first time each step happened. One per lead, so reports
  -- count unique leads, never activities.
  add column if not exists first_attempt_at timestamptz,
  add column if not exists first_contact_at timestamptz,
  add column if not exists meeting_held_at timestamptz,
  add column if not exists proposal_at timestamptz,
  add column if not exists won_at timestamptz,
  add column if not exists lost_at timestamptz,
  add column if not exists lost_reason text,
  -- Actual annual premium and commission, kept as two separate amounts (DKK).
  add column if not exists won_premium_dkk numeric(12, 2),
  add column if not exists won_commission_dkk numeric(12, 2),
  -- Last 8 digits, for "earlier enquiries with the same phone number".
  add column if not exists phone_digits text
    generated always as (right(regexp_replace(phone, '\D', '', 'g'), 8)) stored;

alter table leads
  drop constraint if exists leads_won_amounts_nonnegative;
alter table leads
  add constraint leads_won_amounts_nonnegative
  check (coalesce(won_premium_dkk, 0) >= 0 and coalesce(won_commission_dkk, 0) >= 0);

create index if not exists leads_phone_digits_idx on leads (phone_digits);
create index if not exists leads_unassigned_idx on leads (created_at desc) where assigned_to is null;
create index if not exists leads_assigned_follow_up_idx on leads (assigned_to, next_follow_up_at)
  where next_follow_up_at is not null;

alter table admin_users
  add column if not exists invited_by uuid references admin_users (id) on delete set null,
  add column if not exists invited_at timestamptz,
  add column if not exists deactivated_at timestamptz,
  add column if not exists is_demo boolean not null default false;

-- Backfill milestones for leads that already moved through the old pipeline,
-- so reports on historical leads are not empty. Best effort: the old schema
-- only knew when the status last changed.
update leads set
  first_attempt_at = coalesce(first_attempt_at, last_contacted_at, status_changed_at)
where status <> 'new' and first_attempt_at is null;

update leads set
  first_contact_at = coalesce(first_contact_at, last_contacted_at, status_changed_at)
where status in ('contacted', 'qualified', 'meeting_booked', 'proposal', 'won', 'follow_up')
  and first_contact_at is null;

update leads set proposal_at = coalesce(proposal_at, status_changed_at)
where status = 'proposal' and proposal_at is null;

update leads set won_at = coalesce(won_at, status_changed_at)
where status = 'won' and won_at is null;

update leads set lost_at = coalesce(lost_at, status_changed_at)
where status = 'lost' and lost_at is null;

update leads set is_demo = true
where not is_demo and (lower(email) like '%@example.com' or lower(email) like '%.invalid');

-- --------------------------------------------------------------------------
-- Helpers used by policies and functions
-- --------------------------------------------------------------------------

-- The caller's CRM role, or null when they are not active staff.
create or replace function crm_staff_role()
returns admin_role
language sql
stable
security definer
set search_path = public
as $$
  select role from admin_users where id = auth.uid() and is_active
$$;

create or replace function crm_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(crm_staff_role() = 'admin', false)
$$;

-- Full access to one lead: admins always, advisors on their own leads.
create or replace function crm_can_access_lead(p_lead uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case crm_staff_role()
    when 'admin' then exists (select 1 from leads where id = p_lead)
    when 'advisor' then exists (select 1 from leads where id = p_lead and assigned_to = auth.uid())
    else false
  end
$$;

-- Pipeline order. Activities only ever move a lead forward; going back is
-- an explicit status change.
create or replace function crm_status_rank(p_status lead_status)
returns integer
language sql
immutable
as $$
  select case p_status
    when 'new' then 0
    when 'attempted_contact' then 1
    when 'contacted' then 2
    when 'qualified' then 2
    when 'follow_up' then 2
    when 'meeting_booked' then 3
    when 'meeting_held' then 4
    when 'proposal' then 5
    when 'won' then 6
    when 'lost' then 6
  end
$$;

-- Marketing channel from the attribution we have. Missing data is 'unknown'.
create or replace function crm_channel(p_source text, p_fbclid text, p_gclid text, p_msclkid text)
returns text
language sql
immutable
as $$
  select case
    when p_fbclid is not null
      or lower(coalesce(p_source, '')) ~ '(facebook|instagram|meta|^fb$|^ig$)' then 'meta'
    when p_gclid is not null or lower(coalesce(p_source, '')) ~ 'google' then 'google'
    when p_msclkid is not null or lower(coalesce(p_source, '')) ~ '(bing|microsoft)' then 'microsoft'
    when nullif(btrim(coalesce(p_source, '')), '') is null then 'unknown'
    else 'other'
  end
$$;

-- --------------------------------------------------------------------------
-- Policies: replace "every active staff member sees everything" with the
-- role model above.
-- --------------------------------------------------------------------------
drop policy if exists leads_select_admin on leads;
drop policy if exists leads_update_admin on leads;
drop policy if exists leads_select_staff on leads;
create policy leads_select_staff on leads
  for select to authenticated
  using (crm_is_admin() or (assigned_to = auth.uid() and crm_staff_role() = 'advisor'));

drop policy if exists lead_events_select_admin on lead_events;
drop policy if exists lead_events_insert_admin on lead_events;
drop policy if exists lead_events_select_staff on lead_events;
create policy lead_events_select_staff on lead_events
  for select to authenticated
  using (lead_id is not null and crm_can_access_lead(lead_id));

drop policy if exists lead_notes_select_admin on lead_notes;
drop policy if exists lead_notes_insert_admin on lead_notes;
drop policy if exists lead_notes_update_own on lead_notes;
drop policy if exists lead_notes_select_staff on lead_notes;
create policy lead_notes_select_staff on lead_notes
  for select to authenticated
  using (crm_can_access_lead(lead_id));

drop policy if exists appointments_select_admin on appointments;
drop policy if exists appointments_write_admin on appointments;
drop policy if exists appointments_update_admin on appointments;
drop policy if exists appointments_select_staff on appointments;
create policy appointments_select_staff on appointments
  for select to authenticated
  using (crm_can_access_lead(lead_id));

drop policy if exists companies_select_admin on companies;
drop policy if exists companies_update_admin on companies;
drop policy if exists companies_select_staff on companies;
create policy companies_select_staff on companies
  for select to authenticated
  using (
    crm_is_admin()
    or exists (select 1 from leads l where l.company_id = companies.id and l.assigned_to = auth.uid())
  );

drop policy if exists consent_records_select_admin on consent_records;
drop policy if exists consent_records_select_staff on consent_records;
create policy consent_records_select_staff on consent_records
  for select to authenticated
  using (
    crm_is_admin()
    or exists (select 1 from leads l where l.consent_id = consent_records.id and l.assigned_to = auth.uid())
  );

drop policy if exists notifications_select_admin on notifications;
drop policy if exists notifications_select_staff on notifications;
create policy notifications_select_staff on notifications
  for select to authenticated using (crm_is_admin());

-- admin_users keeps admin_users_select_self: a person reads their own row,
-- active staff read the staff list (names on owners and in the activity log).

-- --------------------------------------------------------------------------
-- Grants: the browser session may read, never write. Writes are functions.
-- --------------------------------------------------------------------------
revoke insert, update, delete on
  leads, lead_notes, appointments, companies, lead_events, notifications, consent_records, admin_users
  from authenticated;
grant select on
  leads, lead_notes, appointments, companies, lead_events, notifications, consent_records, admin_users
  to authenticated;

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- ==========================================================================
-- Public intake
-- ==========================================================================

-- Accepts one enquiry from the website and stores it once.
--
--   * Only whitelisted fields are read. Status is always 'new', the lead is
--     always unassigned, and there are no notes.
--   * The same submission_id always returns the same lead (double tap,
--     retry after a lost response): an advisory lock serialises the two
--     sends, the unique index is the backstop.
--   * Consent, company, lead, creation event and notification intents are
--     written in one transaction: either all of it is stored or none of it.
--   * A light throttle per phone/e-mail and overall caps abuse by anyone who
--     calls the function directly with the public key.
create or replace function submit_lead(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_submission uuid;
  v_existing uuid;
  v_form text := p ->> 'form_source';
  v_type lead_type;
  v_first text := btrim(coalesce(p ->> 'first_name', ''));
  v_last text := btrim(coalesce(p ->> 'last_name', ''));
  v_phone text;
  v_email text := lower(btrim(coalesce(p ->> 'email', '')));
  v_attr jsonb := case when jsonb_typeof(p -> 'attribution') = 'object' then p -> 'attribution' else '{}'::jsonb end;
  v_products text[];
  v_company_name text := nullif(left(btrim(coalesce(p ->> 'company_name', '')), 140), '');
  v_cvr text := nullif(regexp_replace(coalesce(p ->> 'cvr', ''), '\s', '', 'g'), '');
  v_session uuid;
  v_consent_id uuid;
  v_company_id uuid;
  v_lead_id uuid;
  v_score integer;
  v_temp lead_temperature;
  v_goal text := p ->> 'primary_goal';
  v_contact text := p ->> 'preferred_contact_method';
  v_utm_source text := nullif(left(btrim(coalesce(v_attr ->> 'utm_source', '')), 200), '');
  v_answers jsonb := case when jsonb_typeof(p -> 'form_answers') = 'object' then p -> 'form_answers' else '{}'::jsonb end;
  v_estimate jsonb := case when jsonb_typeof(p -> 'calculator_estimate') = 'object' then p -> 'calculator_estimate' else null end;
  v_factors jsonb := case when jsonb_typeof(p -> 'score_factors') = 'array' then p -> 'score_factors' else '[]'::jsonb end;
begin
  begin
    v_submission := (p ->> 'submission_id')::uuid;
  exception when others then
    raise exception 'invalid_submission_id' using errcode = '22023';
  end;
  if v_submission is null then
    raise exception 'invalid_submission_id' using errcode = '22023';
  end if;

  -- Same submission id: one at a time, and the second gets the first's lead.
  perform pg_advisory_xact_lock(hashtextextended(v_submission::text, 0));
  select id into v_existing from leads where submission_id = v_submission;
  if v_existing is not null then
    return jsonb_build_object('lead_id', v_existing, 'duplicate', true);
  end if;

  -- ---- Validation (the website validates first; this is the backstop) ----
  if v_form is null or v_form not in
    ('forsikringstjek', 'ring_op_forside', 'ring_op_privat', 'ring_op_erhverv', 'beregner') then
    raise exception 'invalid_form_source' using errcode = '22023';
  end if;
  if coalesce(p ->> 'lead_type', '') not in ('privat', 'erhverv') then
    raise exception 'invalid_lead_type' using errcode = '22023';
  end if;
  v_type := (p ->> 'lead_type')::lead_type;

  v_phone := regexp_replace(coalesce(p ->> 'phone', ''), '[\s\-().]', '', 'g');
  v_phone := regexp_replace(v_phone, '^(\+45|0045)', '');
  if v_phone !~ '^\d{8}$' then
    raise exception 'invalid_phone' using errcode = '22023';
  end if;
  if length(v_first) < 1 or length(v_first) > 100 or length(v_last) > 100 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if length(v_email) > 160 or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if coalesce((p ->> 'consent')::boolean, false) is not true
     or length(coalesce(p ->> 'consent_text', '')) not between 1 and 2000 then
    raise exception 'consent_required' using errcode = '22023';
  end if;

  select coalesce(array_agg(left(x, 60)), '{}') into v_products
  from (select jsonb_array_elements_text(
          case when jsonb_typeof(p -> 'selected_products') = 'array' then p -> 'selected_products' else '[]'::jsonb end
        ) as x limit 20) s;

  if length(v_answers::text) > 4000 then v_answers := '{}'::jsonb; end if;
  if v_estimate is not null and length(v_estimate::text) > 2000 then v_estimate := null; end if;
  if length(v_factors::text) > 4000 then v_factors := '[]'::jsonb; end if;
  if v_cvr is not null and v_cvr !~ '^\d{8}$' then v_cvr := null; end if;
  if v_goal is not null and v_goal not in ('pris', 'daekning', 'begge', 'muligheder') then v_goal := null; end if;
  if v_contact is not null and v_contact not in ('ring', 'book', 'email') then v_contact := null; end if;

  begin
    v_session := (p ->> 'session_id')::uuid;
  exception when others then
    v_session := null;
  end;

  v_score := greatest(0, least(100, coalesce((p ->> 'score')::integer, 0)));
  v_temp := case when p ->> 'temperature' in ('low', 'medium', 'high')
                 then (p ->> 'temperature')::lead_temperature else 'low' end;

  -- ---- Throttle ------------------------------------------------------------
  if (select count(*) from leads
      where created_at > now() - interval '10 minutes'
        and (lower(email) = v_email or phone = v_phone)) >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if (select count(*) from leads where created_at > now() - interval '1 hour') >= 500 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  -- ---- Store -----------------------------------------------------------------
  insert into consent_records (purpose, consent_text, consent_version, granted, ip_prefix, user_agent)
  values (
    'lead_contact',
    left(p ->> 'consent_text', 2000),
    1,
    true,
    nullif(left(coalesce(p ->> 'ip_prefix', ''), 64), ''),
    nullif(left(coalesce(p ->> 'user_agent', ''), 300), '')
  )
  returning id into v_consent_id;

  if v_type = 'erhverv' and v_company_name is not null then
    if v_cvr is not null then
      -- A known CVR keeps its existing company row; a public form never
      -- renames a company the CRM already knows.
      insert into companies (name, cvr, industry, employee_range)
      values (v_company_name, v_cvr, nullif(left(coalesce(p ->> 'industry', ''), 80), ''),
              nullif(left(coalesce(p ->> 'employees_range', ''), 40), ''))
      on conflict (cvr) where cvr is not null do update set updated_at = now()
      returning id into v_company_id;
    else
      insert into companies (name, industry, employee_range)
      values (v_company_name, nullif(left(coalesce(p ->> 'industry', ''), 80), ''),
              nullif(left(coalesce(p ->> 'employees_range', ''), 40), ''))
      returning id into v_company_id;
    end if;
  end if;

  insert into leads (
    lead_type, status, first_name, last_name, phone, email,
    company_id, industry, employees_range,
    current_provider, selected_products, primary_goal, preferred_contact_method, comment,
    score, temperature, score_factors, scoring_version,
    source, landing_page, referrer,
    utm_source, utm_medium, utm_campaign, utm_content, utm_term, gclid, fbclid, msclkid,
    consent_id, session_id, form_source, submission_id,
    form_answers, calculator_estimate, is_demo
  ) values (
    v_type, 'new', left(v_first, 100), left(v_last, 100), v_phone, v_email,
    v_company_id,
    case when v_type = 'erhverv' then nullif(left(coalesce(p ->> 'industry', ''), 80), '') end,
    case when v_type = 'erhverv' then nullif(left(coalesce(p ->> 'employees_range', ''), 40), '') end,
    nullif(left(btrim(coalesce(p ->> 'current_provider', '')), 120), ''),
    v_products, v_goal, v_contact::contact_method,
    nullif(left(btrim(coalesce(p ->> 'comment', '')), 4000), ''),
    v_score, v_temp, v_factors, greatest(1, coalesce((p ->> 'scoring_version')::integer, 1)),
    case when v_utm_source is not null then 'paid' else 'direct' end,
    nullif(left(coalesce(v_attr ->> 'landing_page', ''), 300), ''),
    nullif(left(coalesce(v_attr ->> 'referrer', ''), 300), ''),
    v_utm_source,
    nullif(left(coalesce(v_attr ->> 'utm_medium', ''), 200), ''),
    nullif(left(coalesce(v_attr ->> 'utm_campaign', ''), 200), ''),
    nullif(left(coalesce(v_attr ->> 'utm_content', ''), 200), ''),
    nullif(left(coalesce(v_attr ->> 'utm_term', ''), 200), ''),
    nullif(left(coalesce(v_attr ->> 'gclid', ''), 200), ''),
    nullif(left(coalesce(v_attr ->> 'fbclid', ''), 200), ''),
    nullif(left(coalesce(v_attr ->> 'msclkid', ''), 200), ''),
    v_consent_id, v_session, v_form, v_submission,
    v_answers, v_estimate,
    v_email like '%@example.com' or v_email like '%.invalid'
  )
  on conflict (submission_id) where submission_id is not null do nothing
  returning id into v_lead_id;

  if v_lead_id is null then
    -- Lost a race the advisory lock should have prevented; the stored lead wins.
    select id into v_lead_id from leads where submission_id = v_submission;
    return jsonb_build_object('lead_id', v_lead_id, 'duplicate', true);
  end if;

  insert into lead_events (lead_id, session_id, event_type, lead_type, landing_page, payload)
  values (
    v_lead_id, v_session, 'lead_created', v_type,
    nullif(left(coalesce(v_attr ->> 'landing_page', ''), 300), ''),
    jsonb_build_object('form_source', v_form, 'score', v_score, 'temperature', v_temp)
  );

  if v_session is not null then
    update lead_events set lead_id = v_lead_id
    where session_id = v_session and lead_id is null;
  end if;

  -- Intentions only; nothing is sent until a delivery integration exists.
  insert into notifications (lead_id, channel, template, recipient, payload)
  values
    (v_lead_id, 'internal', 'advisor_new_lead', null,
     jsonb_build_object('score', v_score, 'temperature', v_temp, 'form_source', v_form)),
    (v_lead_id, 'email', 'lead_confirmation', v_email, '{}'::jsonb);

  return jsonb_build_object('lead_id', v_lead_id, 'duplicate', false);
end;
$$;

-- Anonymous funnel progress. No personal data is accepted.
create or replace function record_funnel_event(p jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_session uuid;
  v_type text := p ->> 'event_type';
begin
  begin
    v_session := (p ->> 'session_id')::uuid;
  exception when others then
    return;
  end;
  if v_session is null or v_type is null or v_type !~ '^[a-z_]{1,40}$' then
    return;
  end if;
  insert into lead_events (session_id, event_type, step_id, step_index, lead_type, landing_page)
  values (
    v_session,
    v_type,
    nullif(left(coalesce(p ->> 'step_id', ''), 60), ''),
    case when (p ->> 'step_index') ~ '^\d{1,2}$' then (p ->> 'step_index')::integer end,
    case when p ->> 'lead_type' in ('privat', 'erhverv') then (p ->> 'lead_type')::lead_type end,
    nullif(left(coalesce(p ->> 'landing_page', ''), 300), '')
  );
end;
$$;

-- ==========================================================================
-- CRM functions (called with the staff member's own session)
-- ==========================================================================

-- Internal: lock a lead the caller may change, or raise.
create or replace function crm_lead_for_write(p_lead uuid)
returns leads
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_role admin_role := crm_staff_role();
  r leads;
begin
  if v_role is null or v_role not in ('admin', 'advisor') then
    raise exception 'not_staff' using errcode = '42501';
  end if;
  select * into r from leads where id = p_lead for update;
  if not found then
    raise exception 'lead_not_found' using errcode = 'P0002';
  end if;
  if v_role = 'admin' or r.assigned_to = auth.uid() then
    return r;
  end if;
  raise exception 'not_your_lead' using errcode = '42501';
end;
$$;

-- Internal: one row in the activity log, attributed to the caller.
create or replace function crm_log_event(p_lead uuid, p_type text, p_payload jsonb default '{}'::jsonb)
returns void
language sql
volatile
security definer
set search_path = public
as $$
  insert into lead_events (lead_id, event_type, actor_id, payload)
  values (p_lead, p_type, auth.uid(), coalesce(p_payload, '{}'::jsonb))
$$;

-- Unassigned leads waiting for an advisor. Only what is needed to choose:
-- no phone, no e-mail, no comment, no notes.
create or replace function crm_queue()
returns table (
  id uuid,
  created_at timestamptz,
  lead_type lead_type,
  form_source text,
  first_name text,
  company_name text,
  selected_products text[],
  utm_source text,
  utm_campaign text,
  channel text,
  score integer,
  temperature lead_temperature,
  is_demo boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if crm_staff_role() is null or crm_staff_role() not in ('admin', 'advisor') then
    raise exception 'not_staff' using errcode = '42501';
  end if;
  return query
    select l.id, l.created_at, l.lead_type, l.form_source, l.first_name, c.name,
           l.selected_products, l.utm_source, l.utm_campaign,
           crm_channel(l.utm_source, l.fbclid, l.gclid, l.msclkid),
           l.score, l.temperature, l.is_demo
    from leads l
    left join companies c on c.id = l.company_id
    where l.assigned_to is null and l.status not in ('won', 'lost')
    order by l.created_at asc
    limit 200;
end;
$$;

-- Take an unassigned lead. Atomic: of two advisors pressing at the same time,
-- exactly one gets it; the other is told who has it.
create or replace function crm_claim_lead(p_lead uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_role admin_role := crm_staff_role();
  v_taken uuid;
  v_owner uuid;
  v_owner_name text;
begin
  if v_role is null or v_role not in ('admin', 'advisor') then
    raise exception 'not_staff' using errcode = '42501';
  end if;

  update leads set assigned_to = auth.uid(), claimed_at = now()
  where id = p_lead and assigned_to is null
  returning id into v_taken;

  if v_taken is not null then
    perform crm_log_event(p_lead, 'claimed', '{}'::jsonb);
    return jsonb_build_object('ok', true);
  end if;

  select assigned_to into v_owner from leads where id = p_lead;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_owner = auth.uid() then
    return jsonb_build_object('ok', true, 'reason', 'already_yours');
  end if;
  select coalesce(full_name, email) into v_owner_name from admin_users where id = v_owner;
  return jsonb_build_object('ok', false, 'reason', 'taken', 'owner_name', v_owner_name);
end;
$$;

-- Admin: assign, reassign or release a lead.
create or replace function crm_assign_lead(p_lead uuid, p_advisor uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_from uuid;
begin
  if not crm_is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if p_advisor is not null and not exists (
    select 1 from admin_users where id = p_advisor and is_active and role in ('admin', 'advisor')
  ) then
    raise exception 'invalid_advisor' using errcode = '22023';
  end if;

  select assigned_to into v_from from leads where id = p_lead for update;
  if not found then
    raise exception 'lead_not_found' using errcode = 'P0002';
  end if;
  if v_from is not distinct from p_advisor then
    return jsonb_build_object('ok', true, 'unchanged', true);
  end if;

  update leads
  set assigned_to = p_advisor,
      claimed_at = case when p_advisor is null then null else now() end
  where id = p_lead;

  perform crm_log_event(p_lead, 'assigned', jsonb_build_object('from', v_from, 'to', p_advisor));
  return jsonb_build_object('ok', true);
end;
$$;

-- One registration after a conversation: what happened, an optional note,
-- and optionally the next agreed follow-up. Everything in one transaction,
-- so the activity log, the lead's status and the report numbers agree.
--
-- p_kind:
--   note            note only (p_note required)
--   call_no_answer  contact attempt without answer
--   call_reached    spoke to the customer
--   follow_up       set or move the next follow-up only
--   proposal_sent   proposal sent
--   won             won; p_details: premium_dkk, commission_dkk (both optional)
--   lost            lost; p_details: reason (required)
--   status          set the status directly (skip steps / reopen);
--                   p_details: status
create or replace function crm_register(
  p_lead uuid,
  p_kind text,
  p_note text default null,
  p_follow_up_at timestamptz default null,
  p_next_action text default null,
  p_clear_follow_up boolean default false,
  p_details jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  r leads;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_next text := nullif(left(btrim(coalesce(p_next_action, '')), 300), '');
  v_note_id uuid;
  v_target lead_status;
  v_premium numeric;
  v_commission numeric;
  v_reason text;
  v_payload jsonb := '{}'::jsonb;
  v_status lead_status;
  v_now timestamptz := now();
begin
  r := crm_lead_for_write(p_lead);
  v_status := r.status;

  if v_note is not null and length(v_note) > 4000 then
    raise exception 'note_too_long' using errcode = '22023';
  end if;

  if p_kind = 'note' then
    if v_note is null then
      raise exception 'note_required' using errcode = '22023';
    end if;

  elsif p_kind in ('call_no_answer', 'call_reached') then
    update leads set
      contact_attempts = contact_attempts + 1,
      last_contacted_at = v_now,
      first_attempt_at = coalesce(first_attempt_at, v_now),
      first_contact_at = case when p_kind = 'call_reached'
                              then coalesce(first_contact_at, v_now) else first_contact_at end
    where id = p_lead;
    v_target := case when p_kind = 'call_reached' then 'contacted'::lead_status
                     else 'attempted_contact'::lead_status end;
    v_payload := jsonb_build_object('reached', p_kind = 'call_reached');

  elsif p_kind = 'follow_up' then
    if p_follow_up_at is null and not p_clear_follow_up then
      raise exception 'follow_up_required' using errcode = '22023';
    end if;

  elsif p_kind = 'proposal_sent' then
    update leads set
      proposal_at = coalesce(proposal_at, v_now),
      first_attempt_at = coalesce(first_attempt_at, v_now),
      first_contact_at = coalesce(first_contact_at, v_now)
    where id = p_lead;
    v_target := 'proposal';

  elsif p_kind = 'won' then
    begin
      v_premium := nullif(p_details ->> 'premium_dkk', '')::numeric;
      v_commission := nullif(p_details ->> 'commission_dkk', '')::numeric;
    exception when others then
      raise exception 'invalid_amount' using errcode = '22023';
    end;
    if coalesce(v_premium, 0) < 0 or coalesce(v_commission, 0) < 0
       or coalesce(v_premium, 0) > 100000000 or coalesce(v_commission, 0) > 100000000 then
      raise exception 'invalid_amount' using errcode = '22023';
    end if;
    update leads set
      status = 'won',
      won_at = v_now,
      lost_at = null,
      lost_reason = null,
      won_premium_dkk = v_premium,
      won_commission_dkk = v_commission,
      first_attempt_at = coalesce(first_attempt_at, v_now),
      first_contact_at = coalesce(first_contact_at, v_now),
      next_follow_up_at = case when p_follow_up_at is null then null else next_follow_up_at end,
      next_action = case when p_follow_up_at is null then null else next_action end
    where id = p_lead;
    v_status := 'won';
    v_payload := jsonb_build_object('premium_dkk', v_premium, 'commission_dkk', v_commission);

  elsif p_kind = 'lost' then
    v_reason := p_details ->> 'reason';
    if v_reason is null or v_reason not in
      ('pris', 'valgt_andet_selskab', 'blev_hos_nuvaerende', 'ingen_kontakt', 'ikke_relevant', 'andet') then
      raise exception 'lost_reason_required' using errcode = '22023';
    end if;
    update leads set
      status = 'lost',
      lost_at = v_now,
      lost_reason = v_reason,
      won_at = null,
      won_premium_dkk = null,
      won_commission_dkk = null,
      next_follow_up_at = case when p_follow_up_at is null then null else next_follow_up_at end,
      next_action = case when p_follow_up_at is null then null else next_action end
    where id = p_lead;
    v_status := 'lost';
    v_payload := jsonb_build_object('reason', v_reason);

  elsif p_kind = 'status' then
    begin
      v_target := (p_details ->> 'status')::lead_status;
    exception when others then
      raise exception 'invalid_status' using errcode = '22023';
    end;
    if v_target is null or v_target in ('won', 'lost') then
      -- Won and lost carry amounts and reasons; they have their own kinds.
      raise exception 'invalid_status' using errcode = '22023';
    end if;
    update leads set
      status = v_target,
      won_at = null, won_premium_dkk = null, won_commission_dkk = null,
      lost_at = null, lost_reason = null,
      first_attempt_at = case when crm_status_rank(v_target) >= 1
                              then coalesce(first_attempt_at, v_now) else first_attempt_at end,
      first_contact_at = case when crm_status_rank(v_target) >= 2
                              then coalesce(first_contact_at, v_now) else first_contact_at end,
      meeting_held_at = case when v_target = 'meeting_held'
                             then coalesce(meeting_held_at, v_now) else meeting_held_at end,
      proposal_at = case when v_target = 'proposal'
                         then coalesce(proposal_at, v_now) else proposal_at end
    where id = p_lead;
    v_payload := jsonb_build_object('from', r.status, 'to', v_target);
    v_status := v_target;
    v_target := null;

  else
    raise exception 'invalid_kind' using errcode = '22023';
  end if;

  -- Forward-only status for activities.
  if v_target is not null and r.status not in ('won', 'lost')
     and crm_status_rank(v_target) > crm_status_rank(r.status) then
    update leads set status = v_target where id = p_lead;
    v_status := v_target;
  end if;

  if v_note is not null then
    insert into lead_notes (lead_id, author_id, body)
    values (p_lead, auth.uid(), v_note)
    returning id into v_note_id;
    v_payload := v_payload || jsonb_build_object('note_id', v_note_id);
  end if;

  if p_kind <> 'note' or v_note_id is not null then
    perform crm_log_event(
      p_lead,
      case p_kind when 'note' then 'note_added' when 'status' then 'status_changed' else p_kind end,
      v_payload
    );
  end if;

  -- Follow-up: a new one replaces the old; a call without a new one closes
  -- the old one (the call was the follow-up).
  if p_follow_up_at is not null then
    update leads set next_follow_up_at = p_follow_up_at, next_action = v_next where id = p_lead;
    perform crm_log_event(p_lead, 'follow_up_set',
      jsonb_build_object('at', p_follow_up_at, 'next_action', v_next));
  elsif p_clear_follow_up or p_kind in ('call_no_answer', 'call_reached') then
    if r.next_follow_up_at is not null then
      update leads set next_follow_up_at = null, next_action = null where id = p_lead;
      perform crm_log_event(p_lead, 'follow_up_cleared', '{}'::jsonb);
    end if;
  elsif v_next is not null then
    update leads set next_action = v_next where id = p_lead;
  end if;

  return jsonb_build_object('ok', true, 'status', v_status);
end;
$$;

-- Book a meeting. Several meetings per lead are fine.
create or replace function crm_book_meeting(
  p_lead uuid,
  p_starts_at timestamptz,
  p_minutes integer default 45,
  p_type appointment_type default 'phone',
  p_location text default null,
  p_note text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  r leads;
  v_id uuid;
begin
  r := crm_lead_for_write(p_lead);
  if p_starts_at is null or p_minutes is null or p_minutes not between 10 and 480 then
    raise exception 'invalid_meeting' using errcode = '22023';
  end if;

  insert into appointments (lead_id, advisor_id, type, status, starts_at, ends_at, location, notes, provider)
  values (
    p_lead, coalesce(r.assigned_to, auth.uid()), coalesce(p_type, 'phone'), 'scheduled',
    p_starts_at, p_starts_at + make_interval(mins => p_minutes),
    nullif(left(btrim(coalesce(p_location, '')), 200), ''),
    nullif(left(btrim(coalesce(p_note, '')), 2000), ''),
    'crm'
  )
  returning id into v_id;

  update leads set
    first_attempt_at = coalesce(first_attempt_at, now()),
    first_contact_at = coalesce(first_contact_at, now()),
    status = case when status not in ('won', 'lost') and crm_status_rank(status) < crm_status_rank('meeting_booked')
                  then 'meeting_booked'::lead_status else status end
  where id = p_lead;

  perform crm_log_event(p_lead, 'meeting_booked',
    jsonb_build_object('appointment_id', v_id, 'starts_at', p_starts_at, 'type', p_type, 'minutes', p_minutes));
  return jsonb_build_object('ok', true, 'appointment_id', v_id);
end;
$$;

-- Record how a meeting went: held, no-show or cancelled.
create or replace function crm_update_meeting(
  p_appointment uuid,
  p_status appointment_status,
  p_note text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  a appointments;
  r leads;
begin
  select * into a from appointments where id = p_appointment;
  if not found then
    raise exception 'appointment_not_found' using errcode = 'P0002';
  end if;
  r := crm_lead_for_write(a.lead_id);
  if p_status is null or p_status = 'scheduled' then
    raise exception 'invalid_meeting_status' using errcode = '22023';
  end if;

  update appointments set
    status = p_status,
    notes = coalesce(nullif(left(btrim(coalesce(p_note, '')), 2000), ''), notes)
  where id = p_appointment;

  if p_status = 'completed' then
    update leads set
      meeting_held_at = coalesce(meeting_held_at, least(a.starts_at, now())),
      first_contact_at = coalesce(first_contact_at, least(a.starts_at, now())),
      first_attempt_at = coalesce(first_attempt_at, least(a.starts_at, now())),
      status = case when status not in ('won', 'lost') and crm_status_rank(status) < crm_status_rank('meeting_held')
                    then 'meeting_held'::lead_status else status end
    where id = a.lead_id;
  end if;

  perform crm_log_event(a.lead_id,
    case p_status when 'completed' then 'meeting_held'
                  when 'no_show' then 'meeting_no_show'
                  else 'meeting_cancelled' end,
    jsonb_build_object('appointment_id', p_appointment, 'starts_at', a.starts_at));
  return jsonb_build_object('ok', true);
end;
$$;

-- Earlier and later enquiries with the same phone number or e-mail.
-- Never merged automatically: families and companies share numbers. The
-- caller sees owner and status, not contact details or notes, of leads that
-- are not theirs.
create or replace function crm_related_leads(p_lead uuid)
returns table (
  id uuid,
  created_at timestamptz,
  form_source text,
  lead_type lead_type,
  status lead_status,
  first_name text,
  assigned_to uuid,
  owner_name text,
  matched_on text,
  can_open boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  me leads;
begin
  if not crm_can_access_lead(p_lead) then
    raise exception 'not_your_lead' using errcode = '42501';
  end if;
  select * into me from leads where leads.id = p_lead;
  return query
    select l.id, l.created_at, l.form_source, l.lead_type, l.status, l.first_name,
           l.assigned_to, coalesce(u.full_name, u.email),
           case when l.phone_digits = me.phone_digits and lower(l.email) = lower(me.email) then 'telefon og e-mail'
                when l.phone_digits = me.phone_digits then 'telefon'
                else 'e-mail' end,
           crm_can_access_lead(l.id)
    from leads l
    left join admin_users u on u.id = l.assigned_to
    where l.id <> p_lead
      and (l.phone_digits = me.phone_digits or lower(l.email) = lower(me.email))
    order by l.created_at desc
    limit 20;
end;
$$;

-- Admin: change a colleague's role, name or access. Cannot lock oneself out.
create or replace function crm_update_staff(
  p_user uuid,
  p_role admin_role default null,
  p_active boolean default null,
  p_full_name text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if not crm_is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if p_user = auth.uid() and (p_active is false or (p_role is not null and p_role <> 'admin')) then
    raise exception 'cannot_lock_out_self' using errcode = '22023';
  end if;
  update admin_users set
    role = coalesce(p_role, role),
    is_active = coalesce(p_active, is_active),
    deactivated_at = case when p_active is false then now()
                          when p_active is true then null
                          else deactivated_at end,
    full_name = coalesce(nullif(btrim(coalesce(p_full_name, '')), ''), full_name)
  where id = p_user;
  if not found then
    raise exception 'staff_not_found' using errcode = 'P0002';
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- Funnel report. Counts unique leads by milestone (first attempt, first
-- contact, first meeting held, first proposal, won), so two meetings with
-- one customer count once.
--
-- p_basis:
--   'created'   the cohort of leads created in the period, and how far each
--               has come by now (conversion rates make sense here)
--   'activity'  how many leads reached each milestone within the period,
--               whenever they were created
create or replace function crm_report(
  p_from timestamptz,
  p_to timestamptz,
  p_basis text default 'created',
  p_segment text default null,
  p_form_source text default null,
  p_channel text default null,
  p_campaign text default null,
  p_advisor uuid default null,
  p_include_demo boolean default false
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_rows jsonb;
begin
  if not crm_is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if p_basis not in ('created', 'activity') then
    raise exception 'invalid_basis' using errcode = '22023';
  end if;

  with base as (
    select l.*,
           crm_channel(l.utm_source, l.fbclid, l.gclid, l.msclkid) as channel,
           l.created_at >= p_from and l.created_at < p_to as in_cohort
    from leads l
    where (p_include_demo or not l.is_demo)
      and (p_segment is null or l.lead_type::text = p_segment)
      and (p_form_source is null or coalesce(l.form_source, '__unknown__') = p_form_source)
      and (p_campaign is null or coalesce(l.utm_campaign, '__unknown__') = p_campaign)
      and (p_channel is null or crm_channel(l.utm_source, l.fbclid, l.gclid, l.msclkid) = p_channel)
      and (p_advisor is null or l.assigned_to = p_advisor)
  ),
  flags as (
    select b.*,
      b.in_cohort as f_lead,
      case when p_basis = 'created' then b.in_cohort and b.first_attempt_at is not null
           else b.first_attempt_at >= p_from and b.first_attempt_at < p_to end as f_attempt,
      case when p_basis = 'created' then b.in_cohort and b.first_contact_at is not null
           else b.first_contact_at >= p_from and b.first_contact_at < p_to end as f_contact,
      case when p_basis = 'created' then b.in_cohort and b.meeting_held_at is not null
           else b.meeting_held_at >= p_from and b.meeting_held_at < p_to end as f_meeting,
      case when p_basis = 'created' then b.in_cohort and b.proposal_at is not null
           else b.proposal_at >= p_from and b.proposal_at < p_to end as f_proposal,
      case when p_basis = 'created' then b.in_cohort and b.won_at is not null and b.status = 'won'
           else b.won_at >= p_from and b.won_at < p_to and b.status = 'won' end as f_won,
      case when p_basis = 'created' then b.in_cohort and b.lost_at is not null and b.status = 'lost'
           else b.lost_at >= p_from and b.lost_at < p_to and b.status = 'lost' end as f_lost
    from base b
  ),
  dims as (
    select f.*, d.dim, d.key
    from flags f
    cross join lateral (values
      ('total', 'all'),
      ('segment', f.lead_type::text),
      ('form_source', coalesce(f.form_source, '__unknown__')),
      ('channel', f.channel),
      ('campaign', coalesce(f.utm_campaign, '__unknown__')),
      ('advisor', coalesce(f.assigned_to::text, '__unassigned__'))
    ) as d(dim, key)
    where f.f_lead or f.f_attempt or f.f_contact or f.f_meeting or f.f_proposal or f.f_won or f.f_lost
  ),
  agg as (
    select dim, key,
      count(*) filter (where f_lead) as leads,
      count(*) filter (where f_attempt) as attempted,
      count(*) filter (where f_contact) as contacted,
      count(*) filter (where f_meeting) as meetings_held,
      count(*) filter (where f_proposal) as proposals,
      count(*) filter (where f_won) as won,
      count(*) filter (where f_lost) as lost,
      coalesce(sum(won_premium_dkk) filter (where f_won), 0) as premium_dkk,
      coalesce(sum(won_commission_dkk) filter (where f_won), 0) as commission_dkk,
      percentile_cont(0.5) within group (
        order by extract(epoch from (first_attempt_at - created_at)) / 60
      ) filter (where f_attempt and (p_basis = 'activity' or f_lead)) as median_minutes_to_attempt,
      avg(extract(epoch from (first_attempt_at - created_at)) / 60)
        filter (where f_attempt and (p_basis = 'activity' or f_lead)) as avg_minutes_to_attempt
    from dims
    group by dim, key
  )
  select coalesce(jsonb_agg(to_jsonb(agg) order by dim, leads desc, key), '[]'::jsonb)
  into v_rows
  from agg;

  return jsonb_build_object(
    'basis', p_basis,
    'from', p_from,
    'to', p_to,
    'rows', v_rows
  );
end;
$$;

-- Filter options for the report: campaigns seen, with or without demo data.
create or replace function crm_report_campaigns(p_include_demo boolean default false)
returns table (campaign text, leads bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not crm_is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  return query
    select coalesce(l.utm_campaign, '__unknown__'), count(*)
    from leads l
    where p_include_demo or not l.is_demo
    group by 1
    order by 2 desc
    limit 200;
end;
$$;

-- Bootstrap: make an existing auth user the first administrator.
-- Run in the Supabase SQL editor; not callable from the API.
create or replace function crm_make_admin(p_email text, p_full_name text default null)
returns text
language plpgsql
volatile
security definer
set search_path = public, auth
as $$
declare
  v_id uuid;
  v_email text;
begin
  select id, email into v_id, v_email from auth.users where lower(email) = lower(btrim(p_email));
  if v_id is null then
    return 'Ingen bruger med den e-mail i Authentication → Users. Opret brugeren først.';
  end if;
  insert into admin_users (id, email, full_name, role, is_active, invited_at)
  values (v_id, v_email, nullif(btrim(coalesce(p_full_name, '')), ''), 'admin', true, now())
  on conflict (id) do update set role = 'admin', is_active = true, deactivated_at = null,
    full_name = coalesce(excluded.full_name, admin_users.full_name);
  return 'OK: ' || v_email || ' er nu administrator i CRM''et.';
end;
$$;

-- --------------------------------------------------------------------------
-- Function privileges. Supabase grants EXECUTE on new functions to anon and
-- authenticated by default; every function here states who may call it.
-- --------------------------------------------------------------------------
revoke all on function submit_lead(jsonb) from public, anon, authenticated;
revoke all on function record_funnel_event(jsonb) from public, anon, authenticated;
grant execute on function submit_lead(jsonb) to anon, authenticated, service_role;
grant execute on function record_funnel_event(jsonb) to anon, authenticated, service_role;

revoke all on function crm_staff_role() from public, anon;
revoke all on function crm_is_admin() from public, anon;
revoke all on function crm_can_access_lead(uuid) from public, anon;
grant execute on function crm_staff_role() to authenticated, service_role;
grant execute on function crm_is_admin() to authenticated, service_role;
grant execute on function crm_can_access_lead(uuid) to authenticated, service_role;

revoke all on function crm_lead_for_write(uuid) from public, anon, authenticated;
revoke all on function crm_log_event(uuid, text, jsonb) from public, anon, authenticated;
revoke all on function crm_make_admin(text, text) from public, anon, authenticated;

revoke all on function crm_queue() from public, anon;
revoke all on function crm_claim_lead(uuid) from public, anon;
revoke all on function crm_assign_lead(uuid, uuid) from public, anon;
revoke all on function crm_register(uuid, text, text, timestamptz, text, boolean, jsonb) from public, anon;
revoke all on function crm_book_meeting(uuid, timestamptz, integer, appointment_type, text, text) from public, anon;
revoke all on function crm_update_meeting(uuid, appointment_status, text) from public, anon;
revoke all on function crm_related_leads(uuid) from public, anon;
revoke all on function crm_update_staff(uuid, admin_role, boolean, text) from public, anon;
revoke all on function crm_report(timestamptz, timestamptz, text, text, text, text, text, uuid, boolean) from public, anon;
revoke all on function crm_report_campaigns(boolean) from public, anon;

grant execute on function crm_queue() to authenticated;
grant execute on function crm_claim_lead(uuid) to authenticated;
grant execute on function crm_assign_lead(uuid, uuid) to authenticated;
grant execute on function crm_register(uuid, text, text, timestamptz, text, boolean, jsonb) to authenticated;
grant execute on function crm_book_meeting(uuid, timestamptz, integer, appointment_type, text, text) to authenticated;
grant execute on function crm_update_meeting(uuid, appointment_status, text) to authenticated;
grant execute on function crm_related_leads(uuid) to authenticated;
grant execute on function crm_update_staff(uuid, admin_role, boolean, text) to authenticated;
grant execute on function crm_report(timestamptz, timestamptz, text, text, text, text, text, uuid, boolean) to authenticated;
grant execute on function crm_report_campaigns(boolean) to authenticated;
