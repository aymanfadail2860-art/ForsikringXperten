import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { dataMode } from "./env";
import { getSessionClient } from "./supabase";

/**
 * The CRM's only way to the data: named database functions (crm_*), called
 * as the signed-in staff member.
 *
 * Every read and write is a function in supabase/migrations (0005, 0006).
 * They decide what the caller may see and do; this file only carries the
 * call. Two transports exist so the same app code can be tested locally:
 *
 *   supabase  PostgREST RPC with the staff member's JWT (always in production)
 *   localpg   a local Postgres with the same migrations; the call runs inside
 *             a transaction with `SET LOCAL ROLE authenticated` and the user
 *             id in request.jwt.claims — what PostgREST does per request.
 *   demo      the public demo: an in-memory Postgres with the same migrations
 *             and fictitious data (src/lib/demo). No Supabase involved.
 */

export class DbError extends Error {
  constructor(
    message: string,
    public code: string | undefined,
  ) {
    super(message);
  }
  /** Not allowed (no staff role, not your lead, admin only). */
  get forbidden() {
    return this.code === "42501";
  }
}

const NAME = /^[a-z_][a-z0-9_]*$/;

export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!NAME.test(fn) || !Object.keys(args).every((k) => NAME.test(k))) {
    throw new Error("Invalid function call");
  }
  const mode = dataMode();
  if (mode === "demo") return demoRpc<T>(fn, args);
  return mode === "localpg" ? localRpc<T>(fn, args) : supabaseRpc<T>(fn, args);
}

/**
 * Demo: run on the in-memory database as the visitor's fictitious colleague,
 * on top of the visitor's own earlier changes. A change that succeeds is
 * added to the visitor's log (their browser) — never stored on the server.
 */
async function demoRpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { demoCall, MUTATING } = await import("./demo/engine");
  const { readDemoUser, readDemoLog, writeDemoLog } = await import("./demo/session");
  const uid = await readDemoUser();
  if (!uid) throw new DbError("not_staff", "42501");
  const log = await readDemoLog();
  let result: unknown;
  try {
    result = await demoCall(uid, fn, args, log);
  } catch (e) {
    const err = e as { message?: string; code?: string };
    throw new DbError(err.message ?? "db_error", err.code);
  }
  const refused = typeof result === "object" && result !== null && (result as { ok?: unknown }).ok === false;
  if (MUTATING.has(fn) && !refused) {
    const saved = await writeDemoLog([...log, { f: fn, a: args, u: uid, t: Date.now() }]);
    if (!saved) throw new DbError("demo_full", "P0001");
  }
  return result as T;
}

async function supabaseRpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const supabase = await getSessionClient();
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new DbError(error.message, error.code);
  return data as T;
}

// --------------------------------------------------------------------------
// Local test transport
// --------------------------------------------------------------------------

type PgPool = import("pg").Pool;
let pool: PgPool | null = null;

async function getPool(): Promise<PgPool> {
  if (!pool) {
    const { Pool } = await import("pg");
    pool = new Pool({ connectionString: process.env.CRM_LOCAL_DATABASE_URL, max: 5 });
  }
  return pool;
}

async function localRpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const uid = await localSessionUserId();
  const client = await (await getPool()).connect();
  try {
    await client.query("begin");
    await client.query(
      "select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)",
      [uid ?? "", JSON.stringify(uid ? { sub: uid, role: "authenticated" } : { role: "anon" })],
    );
    await client.query(uid ? "set local role authenticated" : "set local role anon");
    const names = Object.keys(args);
    const sql = `select ${fn}(${names.map((n, i) => `${n} => $${i + 1}`).join(", ")}) as r`;
    const values = names.map((n) => {
      const v = args[n];
      return v !== null && typeof v === "object" ? JSON.stringify(v) : v;
    });
    const res = await client.query(sql, values);
    await client.query("commit");
    return res.rows[0]?.r as T;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    const err = e as { message?: string; code?: string };
    throw new DbError(err.message ?? "db_error", err.code);
  } finally {
    client.release();
  }
}

/** Superuser query for the emulated login only (local test mode). */
export async function localAdminQuery<R>(sql: string, values: unknown[]): Promise<R[]> {
  if (dataMode() !== "localpg") throw new Error("local mode only");
  const res = await (await getPool()).query(sql, values);
  return res.rows as R[];
}

// Emulated session for local tests: "<user id>.<hmac>" in an httpOnly cookie.
export const LOCAL_COOKIE = "crm_local_session";

export function signLocalSession(uid: string): string {
  const mac = createHmac("sha256", process.env.CRM_LOCAL_SECRET ?? "").update(uid).digest("hex");
  return `${uid}.${mac}`;
}

export async function localSessionUserId(): Promise<string | null> {
  const raw = (await cookies()).get(LOCAL_COOKIE)?.value;
  if (!raw) return null;
  const [uid, mac] = raw.split(".");
  if (!uid || !mac) return null;
  const expected = signLocalSession(uid).split(".")[1]!;
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? uid : null;
}
