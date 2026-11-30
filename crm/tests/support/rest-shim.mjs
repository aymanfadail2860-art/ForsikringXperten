#!/usr/bin/env node
/**
 * TEST HARNESS — stands in for Supabase's REST API on exactly two calls:
 *   POST /rest/v1/rpc/submit_lead
 *   POST /rest/v1/rpc/record_funnel_event
 *
 * Lets the real website (its forms, its /api/leads route and supabase-js)
 * write into the LOCAL test database, so a lead can be followed from the
 * form into the CRM in one automated test. Like PostgREST, it runs each call
 * as the `anon` role, so the database's own grants and checks apply.
 * Everything else answers 404. Never used outside tests.
 *
 *   CRM_LOCAL_DATABASE_URL=… PORT=54399 node tests/support/rest-shim.mjs
 */
import http from "node:http";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.CRM_LOCAL_DATABASE_URL });
const ALLOWED = new Set(["submit_lead", "record_funnel_event"]);

http
  .createServer(async (req, res) => {
    const m = /^\/rest\/v1\/rpc\/([a-z_]+)$/.exec((req.url ?? "").split("?")[0] ?? "");
    if (req.method !== "POST" || !m || !ALLOWED.has(m[1])) {
      res.writeHead(404, { "content-type": "application/json" }).end('{"message":"not found"}');
      return;
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    const c = await pool.connect();
    try {
      const args = JSON.parse(body || "{}");
      await c.query("begin");
      await c.query("set local role anon");
      const r = await c.query(`select ${m[1]}(p => $1::jsonb) as r`, [JSON.stringify(args.p ?? {})]);
      await c.query("commit");
      const out = r.rows[0]?.r;
      if (out === null || out === undefined) res.writeHead(204).end();
      else res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(out));
    } catch (e) {
      await c.query("rollback").catch(() => {});
      res
        .writeHead(400, { "content-type": "application/json" })
        .end(JSON.stringify({ code: e.code, message: e.message, details: null, hint: null }));
    } finally {
      c.release();
    }
  })
  .listen(Number(process.env.PORT ?? 54399), () => console.log("rest-shim ready"));
