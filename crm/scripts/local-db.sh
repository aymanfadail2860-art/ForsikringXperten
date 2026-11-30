#!/usr/bin/env bash
# Builds a fresh local test database with the SAME migrations as Supabase
# (supabase/migrations/*.sql), on top of a minimal stand-in for Supabase's
# auth schema and roles. Used by the CRM's local tests; never by a deployment.
#
#   PGHOST=/tmp PGPORT=5499 PGUSER=postgres scripts/local-db.sh crm_e2e
set -euo pipefail
DB="${1:-crm_e2e}"
HERE="$(cd "$(dirname "$0")" && pwd)"
MIG="$HERE/../../supabase/migrations"
psql -q -d postgres -c "drop database if exists $DB" -c "create database $DB"
psql -q -d "$DB" -v ON_ERROR_STOP=1 <<'SQL'
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create or replace function auth.uid() returns uuid language sql stable as $f$
  select nullif(coalesce(current_setting('request.jwt.claim.sub', true), ''), '')::uuid $f$;
grant usage on schema public, auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
SQL
for f in "$MIG"/0*.sql; do psql -q -d "$DB" -v ON_ERROR_STOP=1 -1 -f "$f" 2>&1 | grep -v NOTICE || true; done
echo "local database $DB ready"
