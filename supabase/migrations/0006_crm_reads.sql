-- ============================================================================
-- CRM read functions.
--
-- The CRM reads through these functions instead of building table queries
-- in the browser-facing API. They are SECURITY INVOKER (the default): they
-- run as the signed-in staff member, so Row Level Security from 0005 decides
-- which rows exist for them. An advisor calling crm_lead_detail() on a
-- colleague's lead gets NULL, exactly as a direct SELECT would.
--
-- Times: "today" is computed in Europe/Copenhagen in the database, so the
-- answer does not depend on the server's time zone.
-- ============================================================================

-- Start of the current day in Danish time (handles summer/winter time).
create or replace function crm_dk_day_start(p_days integer default 0)
returns timestamptz
language sql
stable
as $$
  select ((date_trunc('day', now() at time zone 'Europe/Copenhagen') + make_interval(days => p_days))
          at time zone 'Europe/Copenhagen')
$$;

-- The signed-in staff member, or null.
create or replace function crm_me()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('id', id, 'email', email, 'full_name', full_name, 'role', role, 'is_demo', is_demo)
  from admin_users
  where id = auth.uid() and is_active
$$;

-- A lead as a card in lists. Called only on rows the caller can already see.
create or replace function crm_lead_card(l leads)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'id', l.id,
    'created_at', l.created_at,
    'first_name', l.first_name,
    'last_name', l.last_name,
    'phone', l.phone,
    'email', l.email,
    'lead_type', l.lead_type,
    'status', l.status,
    'form_source', l.form_source,
    'next_follow_up_at', l.next_follow_up_at,
    'next_action', l.next_action,
    'assigned_to', l.assigned_to,
    'owner_name', (select coalesce(u.full_name, u.email) from admin_users u where u.id = l.assigned_to),
    'company_name', (select c.name from companies c where c.id = l.company_id),
    'utm_campaign', l.utm_campaign,
    'channel', crm_channel(l.utm_source, l.fbclid, l.gclid, l.msclkid),
    'contact_attempts', l.contact_attempts,
    'is_demo', l.is_demo
  )
$$;

-- Everyone on the team (active staff only see this; others get their own row).
create or replace function crm_staff_list()
returns jsonb
language sql
stable
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'email', email, 'full_name', full_name, 'role', role,
      'is_active', is_active, 'invited_at', invited_at, 'deactivated_at', deactivated_at,
      'is_demo', is_demo, 'created_at', created_at
    ) order by is_active desc, coalesce(full_name, email)), '[]'::jsonb)
  from admin_users
$$;

-- "Min arbejdsdag": what to do now, in order.
--   p_scope 'me'   the caller's own leads (default)
--   p_scope 'team' everyone's (admins only; advisors always get 'me')
create or replace function crm_workday(p_scope text default 'me')
returns jsonb
language plpgsql
stable
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_role admin_role := crm_staff_role();
  v_team boolean;
  v_start timestamptz := crm_dk_day_start(0);
  v_end timestamptz := crm_dk_day_start(1);
  v_week timestamptz := crm_dk_day_start(8);
begin
  if v_role is null or v_role not in ('admin', 'advisor') then
    raise exception 'not_staff' using errcode = '42501';
  end if;
  v_team := p_scope = 'team' and v_role = 'admin';

  return jsonb_build_object(
    'now', now(),
    'day_start', v_start,
    'day_end', v_end,
    'scope', case when v_team then 'team' else 'me' end,
    'overdue', (
      select coalesce(jsonb_agg(crm_lead_card(l) order by l.next_follow_up_at), '[]'::jsonb)
      from leads l
      where l.next_follow_up_at < now() and l.status not in ('won', 'lost')
        and (v_team or l.assigned_to = v_me)),
    'today', (
      select coalesce(jsonb_agg(crm_lead_card(l) order by l.next_follow_up_at), '[]'::jsonb)
      from leads l
      where l.next_follow_up_at >= now() and l.next_follow_up_at < v_end and l.status not in ('won', 'lost')
        and (v_team or l.assigned_to = v_me)),
    'meetings', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'starts_at', a.starts_at, 'ends_at', a.ends_at, 'type', a.type,
          'status', a.status, 'location', a.location, 'lead', crm_lead_card(l),
          'advisor_name', (select coalesce(u.full_name, u.email) from admin_users u where u.id = a.advisor_id)
        ) order by a.starts_at), '[]'::jsonb)
      from appointments a
      join leads l on l.id = a.lead_id
      where a.status = 'scheduled' and a.starts_at >= v_start and a.starts_at < v_week
        and (v_team or l.assigned_to = v_me or a.advisor_id = v_me)),
    'meetings_without_outcome', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'starts_at', a.starts_at, 'type', a.type, 'lead', crm_lead_card(l)
        ) order by a.starts_at), '[]'::jsonb)
      from appointments a
      join leads l on l.id = a.lead_id
      where a.status = 'scheduled' and a.ends_at < now()
        and (v_team or l.assigned_to = v_me or a.advisor_id = v_me)),
    'no_next_step', (
      select coalesce(jsonb_agg(crm_lead_card(l) order by l.created_at), '[]'::jsonb)
      from (select * from leads l
            where l.next_follow_up_at is null and l.status not in ('won', 'lost')
              and (v_team or l.assigned_to = v_me) and l.assigned_to is not null
              and not exists (select 1 from appointments a where a.lead_id = l.id and a.status = 'scheduled')
            order by l.created_at limit 25) l),
    'queue', (select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) from crm_queue() q),
    'team', case when v_team then (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', u.id, 'name', coalesce(u.full_name, u.email), 'role', u.role,
          'open', (select count(*) from leads l where l.assigned_to = u.id and l.status not in ('won', 'lost')),
          'overdue', (select count(*) from leads l where l.assigned_to = u.id and l.status not in ('won', 'lost')
                        and l.next_follow_up_at < now()),
          'today', (select count(*) from leads l where l.assigned_to = u.id and l.status not in ('won', 'lost')
                      and l.next_follow_up_at >= now() and l.next_follow_up_at < v_end)
        ) order by coalesce(u.full_name, u.email)), '[]'::jsonb)
      from admin_users u where u.is_active and u.role in ('admin', 'advisor'))
      else null end
  );
end;
$$;

-- Lead overview with search and filters.
--   q             name, phone, e-mail or company
--   segment       privat | erhverv
--   advisor       me | unassigned | <uuid>
--   status        lead_status
--   form_source   one of the five forms, or __unknown__
--   channel       meta | google | microsoft | other | unknown
--   campaign      utm_campaign, or __unknown__
--   created_from, created_to   YYYY-MM-DD, Danish dates, inclusive
--   follow_up     overdue | today | week | none
--   closed        open (default) | all | closed
--   include_demo  true to include fictitious leads
--   sort          newest (default) | oldest | follow_up
--   limit, offset
create or replace function crm_lead_list(p jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_q text := nullif(btrim(coalesce(p ->> 'q', '')), '');
  v_digits text;
  v_limit integer := least(greatest(coalesce((p ->> 'limit')::integer, 50), 1), 200);
  v_offset integer := greatest(coalesce((p ->> 'offset')::integer, 0), 0);
  v_from timestamptz;
  v_to timestamptz;
  v_result jsonb;
begin
  if crm_staff_role() is null or crm_staff_role() not in ('admin', 'advisor') then
    raise exception 'not_staff' using errcode = '42501';
  end if;
  v_digits := nullif(regexp_replace(coalesce(v_q, ''), '\D', '', 'g'), '');
  if p ->> 'created_from' ~ '^\d{4}-\d{2}-\d{2}$' then
    v_from := ((p ->> 'created_from')::date)::timestamp at time zone 'Europe/Copenhagen';
  end if;
  if p ->> 'created_to' ~ '^\d{4}-\d{2}-\d{2}$' then
    v_to := (((p ->> 'created_to')::date) + 1)::timestamp at time zone 'Europe/Copenhagen';
  end if;

  with filtered as (
    select l.*
    from leads l
    left join companies c on c.id = l.company_id
    where (coalesce((p ->> 'include_demo')::boolean, false) or not l.is_demo)
      and (v_q is null
           or l.first_name ilike '%' || v_q || '%'
           or l.last_name ilike '%' || v_q || '%'
           or (l.first_name || ' ' || l.last_name) ilike '%' || v_q || '%'
           or l.email ilike '%' || v_q || '%'
           or c.name ilike '%' || v_q || '%'
           or (v_digits is not null and length(v_digits) >= 3 and l.phone like '%' || v_digits || '%'))
      and (p ->> 'segment' is null or l.lead_type::text = p ->> 'segment')
      and (p ->> 'advisor' is null
           or (p ->> 'advisor' = 'me' and l.assigned_to = v_me)
           or (p ->> 'advisor' = 'unassigned' and l.assigned_to is null)
           or (p ->> 'advisor' ~ '^[0-9a-f-]{36}$' and l.assigned_to = (p ->> 'advisor')::uuid))
      and (p ->> 'status' is null or l.status::text = p ->> 'status')
      and (p ->> 'form_source' is null or coalesce(l.form_source, '__unknown__') = p ->> 'form_source')
      and (p ->> 'channel' is null or crm_channel(l.utm_source, l.fbclid, l.gclid, l.msclkid) = p ->> 'channel')
      and (p ->> 'campaign' is null or coalesce(l.utm_campaign, '__unknown__') = p ->> 'campaign')
      and (v_from is null or l.created_at >= v_from)
      and (v_to is null or l.created_at < v_to)
      and (case coalesce(p ->> 'closed', 'open')
             when 'open' then l.status not in ('won', 'lost')
             when 'closed' then l.status in ('won', 'lost')
             else true end)
      and (case p ->> 'follow_up'
             when 'overdue' then l.next_follow_up_at < now()
             when 'today' then l.next_follow_up_at >= crm_dk_day_start(0) and l.next_follow_up_at < crm_dk_day_start(1)
             when 'week' then l.next_follow_up_at >= crm_dk_day_start(0) and l.next_follow_up_at < crm_dk_day_start(7)
             when 'none' then l.next_follow_up_at is null
             else true end)
  )
  select jsonb_build_object(
    'total', (select count(*) from filtered),
    'rows', coalesce((
      select jsonb_agg(crm_lead_card(f) order by
        case when p ->> 'sort' = 'follow_up' then f.next_follow_up_at end asc nulls last,
        case when p ->> 'sort' = 'oldest' then f.created_at end asc,
        f.created_at desc)
      from (select * from filtered
            order by
              case when p ->> 'sort' = 'follow_up' then next_follow_up_at end asc nulls last,
              case when p ->> 'sort' = 'oldest' then created_at end asc,
              created_at desc
            limit v_limit offset v_offset) f), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;

-- One lead with everything the lead page shows. NULL when the caller may not
-- see the lead (RLS), so a guessed id reveals nothing.
create or replace function crm_lead_detail(p_lead uuid)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'lead', to_jsonb(l) - 'score_factors',
    'channel', crm_channel(l.utm_source, l.fbclid, l.gclid, l.msclkid),
    'owner', (select jsonb_build_object('id', u.id, 'name', coalesce(u.full_name, u.email))
              from admin_users u where u.id = l.assigned_to),
    'company', (select jsonb_build_object('name', c.name, 'cvr', c.cvr, 'industry', c.industry,
                                          'employee_range', c.employee_range)
                from companies c where c.id = l.company_id),
    'consent', (select jsonb_build_object('created_at', cr.created_at, 'text', cr.consent_text)
                from consent_records cr where cr.id = l.consent_id),
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object('id', n.id, 'created_at', n.created_at, 'body', n.body,
                                          'author', coalesce(u.full_name, u.email)) order by n.created_at desc)
      from lead_notes n left join admin_users u on u.id = n.author_id
      where n.lead_id = l.id), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('id', e.id, 'created_at', e.created_at, 'type', e.event_type,
                                          'payload', e.payload, 'actor', coalesce(u.full_name, u.email))
                       order by e.created_at desc, e.id desc)
      from lead_events e left join admin_users u on u.id = e.actor_id
      where e.lead_id = l.id and (e.actor_id is not null or e.event_type = 'lead_created')), '[]'::jsonb),
    'appointments', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'starts_at', a.starts_at, 'ends_at', a.ends_at,
                                          'type', a.type, 'status', a.status, 'location', a.location,
                                          'notes', a.notes,
                                          'advisor', (select coalesce(u.full_name, u.email) from admin_users u where u.id = a.advisor_id))
                       order by a.starts_at desc)
      from appointments a where a.lead_id = l.id), '[]'::jsonb),
    'related', coalesce((select jsonb_agg(to_jsonb(r)) from crm_related_leads(l.id) r), '[]'::jsonb)
  )
  from leads l
  where l.id = p_lead
$$;

-- Admin: give a newly invited auth user their CRM role. The auth user itself
-- is created server-side by the CRM (Supabase Auth admin API); this is the
-- part that grants access, and it is checked here, in the database.
create or replace function crm_add_staff(p_user uuid, p_email text, p_full_name text, p_role admin_role)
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
  if p_role not in ('admin', 'advisor') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;
  insert into admin_users (id, email, full_name, role, is_active, invited_by, invited_at)
  values (p_user, lower(btrim(p_email)), nullif(btrim(coalesce(p_full_name, '')), ''), p_role, true, auth.uid(), now())
  on conflict (id) do update set
    role = excluded.role,
    full_name = coalesce(excluded.full_name, admin_users.full_name),
    is_active = true,
    deactivated_at = null,
    invited_by = excluded.invited_by,
    invited_at = excluded.invited_at;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function crm_me() from public, anon;
revoke all on function crm_lead_card(leads) from public, anon;
revoke all on function crm_staff_list() from public, anon;
revoke all on function crm_workday(text) from public, anon;
revoke all on function crm_lead_list(jsonb) from public, anon;
revoke all on function crm_lead_detail(uuid) from public, anon;
revoke all on function crm_add_staff(uuid, text, text, admin_role) from public, anon;
revoke all on function crm_dk_day_start(integer) from public, anon;

grant execute on function crm_me() to authenticated;
grant execute on function crm_lead_card(leads) to authenticated;
grant execute on function crm_staff_list() to authenticated;
grant execute on function crm_workday(text) to authenticated;
grant execute on function crm_lead_list(jsonb) to authenticated;
grant execute on function crm_lead_detail(uuid) to authenticated;
grant execute on function crm_add_staff(uuid, text, text, admin_role) to authenticated;
grant execute on function crm_dk_day_start(integer) to authenticated;
