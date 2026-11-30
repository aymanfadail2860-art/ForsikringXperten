import "server-only";
import { PGlite } from "@electric-sql/pglite";
import { MIGRATIONS } from "./migrations.generated";
import { seedDemo } from "./seed";

/**
 * The demo's database: real Postgres (PGlite, in this server's memory) with
 * exactly the same migrations, roles, Row Level Security and crm_* functions
 * as Supabase — and fictitious data only. It never connects to Supabase.
 *
 * Visitors never write to it. Each visitor's changes live in their own
 * browser (a cookie holding an action log). For every call, the log is
 * replayed inside a transaction, the requested function runs, and the
 * transaction is rolled back. So every visitor sees the shared fictitious
 * starting point plus only their own changes, and nothing is kept here.
 */

export type DemoAction = {
  /** crm_* function */
  f: string;
  /** its arguments */
  a: Record<string, unknown>;
  /** acting demo user */
  u: string;
  /** when it happened (ms since epoch) */
  t: number;
};

/** Functions that change data. Only these are recorded and replayed. */
export const MUTATING = new Set([
  "crm_claim_lead",
  "crm_assign_lead",
  "crm_register",
  "crm_book_meeting",
  "crm_update_meeting",
  "crm_update_staff",
  "crm_add_staff",
]);

// The parts of Supabase the migrations rely on: its API roles and auth.uid().
const BOOTSTRAP = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create or replace function auth.uid() returns uuid language sql stable as $f$
  select nullif(coalesce(current_setting('request.jwt.claim.sub', true), ''), '')::uuid $f$;
grant usage on schema public, auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`;

let booting: Promise<PGlite> | null = null;

function boot(): Promise<PGlite> {
  booting ??= (async () => {
    const db = new PGlite();
    await db.exec(BOOTSTRAP);
    for (const m of MIGRATIONS) {
      // gen_random_uuid() is built in; the extension is not needed here.
      await db.exec(m.sql.replace(/create extension if not exists "pgcrypto";/g, ""));
    }
    await seedDemo(async (who, sql, params = []) =>
      who === "owner" ? (await db.query<Record<string, unknown>>(sql, params)).rows : asUser(db, who, sql, params, true),
    );
    return db;
  })().catch((e) => {
    booting = null;
    throw e;
  });
  return booting;
}

type Queryable = Pick<PGlite, "query">;

/** Runs SQL as a CRM user (or the anonymous website), like PostgREST does. */
async function asUser(
  db: Queryable,
  uid: string | null,
  sql: string,
  params: unknown[] = [],
  ownTransaction = false,
): Promise<Record<string, unknown>[]> {
  if (ownTransaction) await db.query("begin");
  try {
    await db.query("select set_config('request.jwt.claim.sub', $1, true)", [uid ?? ""]);
    await db.query(uid ? "set local role authenticated" : "set local role anon");
    const res = await db.query<Record<string, unknown>>(sql, params);
    await db.query("reset role");
    if (ownTransaction) await db.query("commit");
    return res.rows;
  } catch (e) {
    if (ownTransaction) await db.query("rollback").catch(() => {});
    else await db.query("reset role").catch(() => {});
    throw e;
  }
}

const NAME = /^[a-z_][a-z0-9_]*$/;

function callSql(fn: string, args: Record<string, unknown>): { sql: string; params: unknown[] } {
  const names = Object.keys(args);
  if (!NAME.test(fn) || !names.every((n) => NAME.test(n))) throw new Error("Invalid function call");
  return {
    sql: `select ${fn}(${names.map((n, i) => `${n} => $${i + 1}`).join(", ")}) as r`,
    params: names.map((n) => {
      const v = args[n];
      return v !== null && typeof v === "object" ? JSON.stringify(v) : v;
    }),
  };
}

/**
 * Inside the replay everything happens "now" (one transaction). Put the
 * rows a replayed action created back at the moment the visitor did it, so
 * the activity log and the follow-ups read correctly.
 */
async function backdate(db: Queryable, at: Date) {
  const t = at.toISOString();
  await db.query("update lead_events set created_at = $1 where created_at = now()", [t]);
  await db.query("update lead_notes set created_at = $1, updated_at = $1 where created_at = now()", [t]);
  await db.query(
    `update leads set
       first_attempt_at   = case when first_attempt_at   = now() then $1::timestamptz else first_attempt_at end,
       first_contact_at   = case when first_contact_at   = now() then $1::timestamptz else first_contact_at end,
       last_contacted_at  = case when last_contacted_at  = now() then $1::timestamptz else last_contacted_at end,
       claimed_at         = case when claimed_at         = now() then $1::timestamptz else claimed_at end,
       proposal_at        = case when proposal_at        = now() then $1::timestamptz else proposal_at end,
       meeting_held_at    = case when meeting_held_at    = now() then $1::timestamptz else meeting_held_at end,
       won_at             = case when won_at             = now() then $1::timestamptz else won_at end,
       lost_at            = case when lost_at            = now() then $1::timestamptz else lost_at end
     where now() in (first_attempt_at, first_contact_at, last_contacted_at, claimed_at,
                     proposal_at, meeting_held_at, won_at, lost_at)`,
    [t],
  );
}

// One call at a time: PGlite is a single connection.
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job);
  queue = run.catch(() => {});
  return run;
}

/**
 * Calls a crm_* function as `uid`, on top of the visitor's own changes.
 * Returns the function's result; the database is left exactly as it was.
 */
export function demoCall(
  uid: string,
  fn: string,
  args: Record<string, unknown>,
  log: DemoAction[],
): Promise<unknown> {
  return exclusive(async () => {
    const db = await boot();
    await db.query("begin");
    try {
      for (const act of log) {
        await db.query("savepoint replay");
        try {
          const call = callSql(act.f, act.a);
          await asUser(db, act.u, call.sql, call.params);
          await backdate(db, new Date(act.t));
          await db.query("release savepoint replay");
        } catch {
          // A change that no longer applies is skipped, not fatal.
          await db.query("rollback to savepoint replay");
        }
      }
      const call = callSql(fn, args);
      const rows = await asUser(db, uid, call.sql, call.params);
      return rows[0]?.r ?? null;
    } finally {
      await db.query("rollback").catch(() => {});
    }
  });
}
