-- Which form a lead came from, and a one-time submission id per send.
--
-- form_source: the forsikringstjek ('forsikringstjek'), one of the
-- "Bliv ringet op" forms ('ring_op_forside', 'ring_op_privat',
-- 'ring_op_erhverv') or the savings calculator ('beregner'). Shown to the
-- advisor in the CRM next to the campaign data.
--
-- submission_id: generated in the browser once per form and reused on every
-- retry of the same send. The unique index makes a double tap — or a retry
-- after a lost response — land on the lead that already exists instead of
-- creating a second one.

alter table leads
  add column if not exists form_source text,
  add column if not exists submission_id uuid;

create unique index if not exists leads_submission_id_key
  on leads (submission_id)
  where submission_id is not null;

create index if not exists leads_form_source_idx on leads (form_source);
