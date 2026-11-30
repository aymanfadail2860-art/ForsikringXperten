-- ============================================================================
-- Access and workflow test for the CRM database layer (0005_crm.sql).
--
-- Runs as one transaction and ends in ROLLBACK: nothing is left behind.
-- Uses fictitious people only. Run with:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/crm_access.sql
-- or paste into the Supabase SQL editor. Any failed check raises an error
-- that names the check; success ends with the line 'CRM_ACCESS_TESTS_OK'.
--
-- Identities are simulated the way PostgREST does it: SET ROLE plus the
-- JWT subject in request.jwt.claim(s).
-- ============================================================================
begin;

create function pg_temp.act_as(p_role text, p_sub uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(p_sub::text, ''), true);
  perform set_config('request.jwt.claims',
    case when p_sub is null then '{"role":"anon"}'
         else json_build_object('sub', p_sub, 'role', p_role)::text end, true);
  execute format('set local role %I', p_role);
end $$;

create function pg_temp.check(p_ok boolean, p_name text) returns void language plpgsql as $$
begin
  if p_ok is not true then raise exception 'CHECK FAILED: %', p_name; end if;
end $$;

-- Runs p_sql and returns the SQLSTATE it failed with, or 'ok'.
create function pg_temp.try(p_sql text) returns text language plpgsql as $$
begin
  execute p_sql;
  return 'ok';
exception when others then
  return sqlstate || ' ' || sqlerrm;
end $$;

-- ---- Fixture: fictitious staff -------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000a001', 'test.admin@example.com'),
  ('00000000-0000-4000-8000-00000000a002', 'test.raadgiver.a@example.com'),
  ('00000000-0000-4000-8000-00000000a003', 'test.raadgiver.b@example.com'),
  ('00000000-0000-4000-8000-00000000a004', 'test.kunde@example.com');
insert into admin_users (id, email, full_name, role, is_active, is_demo) values
  ('00000000-0000-4000-8000-00000000a001', 'test.admin@example.com', 'Test Admin', 'admin', true, true),
  ('00000000-0000-4000-8000-00000000a002', 'test.raadgiver.a@example.com', 'Test Rådgiver A', 'advisor', true, true),
  ('00000000-0000-4000-8000-00000000a003', 'test.raadgiver.b@example.com', 'Test Rådgiver B', 'advisor', true, true);
-- a004 is a signed-in account WITHOUT a staff row.

create temp table t (k text primary key, v text);
grant all on t to anon, authenticated;

-- ---- 1. Public intake (anon) ---------------------------------------------
select pg_temp.act_as('anon', null);

select pg_temp.check(pg_temp.try('select count(*) from leads') like '42501%', 'anon cannot read leads');
select pg_temp.check(pg_temp.try('select * from crm_queue()') like '42501%', 'anon cannot call crm_queue');
select pg_temp.check(pg_temp.try('select * from admin_users') like '42501%', 'anon cannot read admin_users');

insert into t select 'lead1', submit_lead(jsonb_build_object(
  'submission_id', '11111111-1111-4111-8111-111111111111',
  'form_source', 'ring_op_erhverv', 'lead_type', 'erhverv',
  'first_name', 'Testine', 'last_name', 'Testsen', 'phone', '+45 20 30 40 50',
  'email', 'testine@example.com', 'company_name', 'Test ApS', 'cvr', '12345678',
  'consent', true, 'consent_text', 'Jeg accepterer ...',
  -- Fields a customer must never be able to set:
  'status', 'won', 'assigned_to', '00000000-0000-4000-8000-00000000a002',
  'next_action', 'hack', 'is_demo', false, 'won_premium_dkk', 999,
  'attribution', jsonb_build_object('utm_source', 'facebook', 'utm_campaign', 'erhverv-nov', 'fbclid', 'fb.1')
)) ->> 'lead_id';

-- Same submission id again: same lead, no second row.
select pg_temp.check(
  (submit_lead(jsonb_build_object(
    'submission_id', '11111111-1111-4111-8111-111111111111',
    'form_source', 'ring_op_erhverv', 'lead_type', 'erhverv',
    'first_name', 'Testine', 'last_name', 'Testsen', 'phone', '20304050',
    'email', 'testine@example.com', 'consent', true, 'consent_text', 'x')) ->> 'duplicate')::boolean
  and (submit_lead(jsonb_build_object('submission_id', '11111111-1111-4111-8111-111111111111')) ->> 'lead_id')
      = (select v from t where k = 'lead1'),
  'retry with same submission id returns the same lead');

select pg_temp.check(pg_temp.try($q$select submit_lead('{"submission_id":"22222222-2222-4222-8222-222222222222","form_source":"admin","lead_type":"privat","first_name":"A","phone":"20304050","email":"a@example.com","consent":true,"consent_text":"x"}')$q$) like '22023%invalid_form_source%',
  'unknown form source rejected');
select pg_temp.check(pg_temp.try($q$select submit_lead('{"submission_id":"22222222-2222-4222-8222-222222222223","form_source":"beregner","lead_type":"privat","first_name":"A","phone":"20304050","email":"a@example.com","consent":false,"consent_text":"x"}')$q$) like '22023%consent_required%',
  'missing consent rejected');

insert into t select 'lead2', submit_lead(jsonb_build_object(
  'submission_id', '33333333-3333-4333-8333-333333333333',
  'form_source', 'beregner', 'lead_type', 'privat',
  'first_name', 'Peter', 'last_name', 'Prøve', 'phone', '20304050',
  'email', 'peter@example.com', 'consent', true, 'consent_text', 'x',
  'calculator_estimate', jsonb_build_object('low', 2000, 'high', 4000)
)) ->> 'lead_id';

reset role;
select pg_temp.check((select count(*) from leads where submission_id = '11111111-1111-4111-8111-111111111111') = 1,
  'exactly one row per submission id');
select pg_temp.check((select status = 'new' and assigned_to is null and next_action is null
                             and won_premium_dkk is null and is_demo and form_source = 'ring_op_erhverv'
                             and phone = '20304050' and utm_campaign = 'erhverv-nov'
                      from leads where id = (select v::uuid from t where k = 'lead1')),
  'intake ignores internal fields and keeps source, campaign and segment');
select pg_temp.check((select count(*) from lead_events where lead_id = (select v::uuid from t where k = 'lead1')
                      and event_type = 'lead_created') = 1, 'one creation event');

-- ---- 2. Signed-in account without a staff role ---------------------------
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a004');
select pg_temp.check((select count(*) from leads) = 0, 'non-staff sees no leads');
select pg_temp.check((select count(*) from lead_events) = 0, 'non-staff sees no events');
select pg_temp.check(pg_temp.try('select * from crm_queue()') like '42501%', 'non-staff cannot read the queue');
select pg_temp.check(pg_temp.try(format('select crm_claim_lead(%L)', (select v from t where k = 'lead1'))) like '42501%',
  'non-staff cannot claim');
select pg_temp.check(pg_temp.try(format('update leads set status = %L where id = %L', 'won', (select v from t where k = 'lead1'))) like '42501%',
  'non-staff cannot update leads directly');
reset role;

-- ---- 3. Advisor A claims; advisor B is refused ---------------------------
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a002');
select pg_temp.check((select count(*) from leads) = 0, 'advisor sees no unassigned lead rows');
select pg_temp.check((select count(*) from crm_queue() q where q.id = (select v::uuid from t where k = 'lead1')) = 1,
  'advisor sees the lead in the shared queue');
select pg_temp.check((crm_claim_lead((select v::uuid from t where k = 'lead1')) ->> 'ok')::boolean, 'advisor A claims');
select pg_temp.check((select count(*) from leads) = 1, 'advisor A now sees the lead');
select pg_temp.check(pg_temp.try(format('update leads set status = %L where id = %L', 'won', (select v from t where k = 'lead1'))) like '42501%',
  'advisor cannot update leads directly');
select pg_temp.check(pg_temp.try(format('insert into lead_notes (lead_id, author_id, body) values (%L, auth.uid(), %L)', (select v from t where k = 'lead1'), 'x')) like '42501%',
  'advisor cannot insert notes directly');
reset role;

select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a003');
select pg_temp.check((crm_claim_lead((select v::uuid from t where k = 'lead1')) ->> 'reason') = 'taken'
  and (crm_claim_lead((select v::uuid from t where k = 'lead1')) ->> 'owner_name') = 'Test Rådgiver A',
  'advisor B is told the lead is taken and by whom');
select pg_temp.check((select count(*) from leads where id = (select v::uuid from t where k = 'lead1')) = 0,
  'advisor B cannot read A''s lead');
select pg_temp.check(pg_temp.try(format('select crm_register(%L, %L, %L)', (select v from t where k = 'lead1'), 'note', 'x')) like '42501%not_your_lead%',
  'advisor B cannot write to A''s lead');
select pg_temp.check(pg_temp.try(format('select * from crm_related_leads(%L)', (select v from t where k = 'lead1'))) like '42501%',
  'advisor B cannot list related leads for A''s lead');
select pg_temp.check(pg_temp.try('select crm_report(now() - interval ''1 day'', now() + interval ''1 day'')') like '42501%admin_only%',
  'advisor cannot run reports');
reset role;

-- ---- 4. Advisor A works the lead ------------------------------------------
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a002');
select crm_register((select v::uuid from t where k = 'lead1'), 'call_no_answer');
select crm_register((select v::uuid from t where k = 'lead1'), 'call_reached',
  'Vil tale med sin partner først', '2030-01-04 09:00:00+00', 'Ring fredag kl. 10');
select pg_temp.check((select status = 'contacted' and contact_attempts = 2 and first_attempt_at is not null
                             and first_contact_at is not null and next_follow_up_at = '2030-01-04 09:00:00+00'
                             and next_action = 'Ring fredag kl. 10'
                      from leads where id = (select v::uuid from t where k = 'lead1')),
  'call registration updates status, milestones and follow-up');
select pg_temp.check((select count(*) from lead_notes where lead_id = (select v::uuid from t where k = 'lead1')) = 1,
  'advisor reads own notes');

insert into t select 'm1', crm_book_meeting((select v::uuid from t where k = 'lead1'), now() - interval '2 hours', 45, 'video') ->> 'appointment_id';
insert into t select 'm2', crm_book_meeting((select v::uuid from t where k = 'lead1'), now() - interval '1 hour', 30, 'phone') ->> 'appointment_id';
select crm_update_meeting((select v::uuid from t where k = 'm1'), 'completed');
select crm_update_meeting((select v::uuid from t where k = 'm2'), 'completed');
select crm_register((select v::uuid from t where k = 'lead1'), 'proposal_sent');
select pg_temp.check(pg_temp.try(format('select crm_register(%L, %L)', (select v from t where k = 'lead1'), 'lost')) like '22023%lost_reason_required%',
  'lost needs a reason');
select crm_register((select v::uuid from t where k = 'lead1'), 'won', null, null, null, false,
  '{"premium_dkk": "18500", "commission_dkk": "2775.50"}');
select pg_temp.check((select status = 'won' and won_premium_dkk = 18500 and won_commission_dkk = 2775.50
                             and meeting_held_at is not null and proposal_at is not null and next_follow_up_at is null
                      from leads where id = (select v::uuid from t where k = 'lead1')),
  'won stores premium and commission separately and closes the follow-up');
select pg_temp.check((select array_agg(event_type order by id) from lead_events
                      where lead_id = (select v::uuid from t where k = 'lead1'))
  = array['lead_created','claimed','call_no_answer','call_reached','follow_up_set','meeting_booked','meeting_booked',
          'meeting_held','meeting_held','proposal_sent','won']::text[],
  'activity log is complete and in order');
select pg_temp.check((select count(*) from lead_events where lead_id = (select v::uuid from t where k = 'lead1')
                      and event_type <> 'lead_created' and actor_id is distinct from '00000000-0000-4000-8000-00000000a002') = 0,
  'every staff event is attributed to the advisor');
reset role;

-- ---- 5. Admin: report counts unique leads ---------------------------------
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a001');
select pg_temp.check((select count(*) from leads where id in (select v::uuid from t where k like 'lead%')) = 2,
  'admin sees every lead');
insert into t select 'report', crm_report(now() - interval '1 day', now() + interval '1 day', 'created',
  p_segment => 'erhverv', p_channel => 'meta', p_campaign => 'erhverv-nov', p_include_demo => true)::text;
select pg_temp.check((select r ->> 'leads' = '1' and r ->> 'contacted' = '1' and r ->> 'meetings_held' = '1'
                             and r ->> 'proposals' = '1' and r ->> 'won' = '1' and (r ->> 'premium_dkk')::numeric = 18500
                      from (select jsonb_array_elements(v::jsonb -> 'rows') r from t where k = 'report') x
                      where r ->> 'dim' = 'total'),
  'report: two meetings with one customer count as one lead with a meeting');
select pg_temp.check(
  (select coalesce(jsonb_array_length(crm_report(now() - interval '1 day', now() + interval '1 day') -> 'rows'), 0)) = 0,
  'report leaves demo leads out by default');

select crm_assign_lead((select v::uuid from t where k = 'lead2'), '00000000-0000-4000-8000-00000000a003');
select pg_temp.check(pg_temp.try($q$select crm_update_staff('00000000-0000-4000-8000-00000000a001', p_active => false)$q$) like '22023%cannot_lock_out_self%',
  'admin cannot deactivate themselves');
select crm_update_staff('00000000-0000-4000-8000-00000000a003', p_active => false);
reset role;

-- ---- 6. A deactivated advisor loses access at once ------------------------
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a003');
select pg_temp.check((select count(*) from leads) = 0, 'deactivated advisor sees nothing, even with a session');
select pg_temp.check(pg_temp.try(format('select crm_register(%L, %L, %L)', (select v from t where k = 'lead2'), 'note', 'x')) like '42501%not_staff%',
  'deactivated advisor cannot write');
reset role;

-- ---- 7. Read functions (0006) follow the same rules ------------------------
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a002');
select pg_temp.check(crm_lead_detail((select v::uuid from t where k = 'lead1')) is not null,
  'advisor A opens own lead');
select pg_temp.check(crm_lead_detail((select v::uuid from t where k = 'lead2')) is null,
  'advisor A gets nothing for a colleague''s lead');
select pg_temp.check((crm_lead_list('{"closed":"all","include_demo":true}') ->> 'total')::int = 1,
  'advisor A''s overview lists only own leads');
select pg_temp.check((crm_me() ->> 'role') = 'advisor', 'crm_me returns the role');
reset role;
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a004');
select pg_temp.check(crm_me() is null, 'non-staff has no CRM identity');
select pg_temp.check(crm_lead_detail((select v::uuid from t where k = 'lead1')) is null, 'non-staff opens nothing');
select pg_temp.check(pg_temp.try('select crm_workday()') like '42501%', 'non-staff has no workday');
select pg_temp.check(pg_temp.try($q$select crm_add_staff('00000000-0000-4000-8000-00000000a004', 'x@example.com', 'X', 'admin')$q$) like '42501%',
  'non-staff cannot grant themselves a role');
reset role;
select pg_temp.act_as('anon', null);
select pg_temp.check(pg_temp.try('select crm_lead_list()') like '42501%', 'anon cannot list leads');
select pg_temp.check(pg_temp.try('select crm_me()') like '42501%', 'anon cannot call crm_me');
reset role;
select pg_temp.act_as('authenticated', '00000000-0000-4000-8000-00000000a001');
select pg_temp.check((crm_lead_list('{"closed":"all","include_demo":true,"segment":"erhverv","channel":"meta"}') ->> 'total')::int = 1,
  'admin filters the overview by segment and channel');
select pg_temp.check(jsonb_array_length(crm_workday('team') -> 'team') >= 2, 'admin sees the team summary');
reset role;

select 'CRM_ACCESS_TESTS_OK' as result;
rollback;
