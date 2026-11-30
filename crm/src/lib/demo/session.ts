import "server-only";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { cookies, headers } from "next/headers";
import type { DemoAction } from "./engine";
import { DEMO_STAFF_IDS } from "./seed";

/**
 * The demo visitor's own state, kept in their browser only:
 *   crm_demo_user     which fictitious colleague they are
 *   crm_demo_log_N    their changes, compressed (split over a few cookies)
 * Another browser, phone or private window starts from the same fictitious
 * starting point and never sees these changes.
 */
export const DEMO_USER_COOKIE = "crm_demo_user";
const LOG_COOKIE = "crm_demo_log_";
const CHUNK = 3500;
const MAX_CHUNKS = 5;
export const MAX_ACTIONS = 150;

export function encodeLog(log: DemoAction[]): string[] {
  const packed = deflateRawSync(Buffer.from(JSON.stringify(log))).toString("base64url");
  const parts: string[] = [];
  for (let i = 0; i < packed.length; i += CHUNK) parts.push(packed.slice(i, i + CHUNK));
  return parts;
}

export function decodeLog(parts: string[]): DemoAction[] {
  if (!parts.length) return [];
  try {
    const data = JSON.parse(inflateRawSync(Buffer.from(parts.join(""), "base64url")).toString("utf8"));
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (a): a is DemoAction =>
          a && typeof a.f === "string" && typeof a.u === "string" && typeof a.t === "number" && typeof a.a === "object",
      )
      .filter((a) => DEMO_STAFF_IDS.has(a.u))
      .slice(0, MAX_ACTIONS);
  } catch {
    return [];
  }
}

export async function readDemoUser(): Promise<string | null> {
  const id = (await cookies()).get(DEMO_USER_COOKIE)?.value ?? null;
  return id && DEMO_STAFF_IDS.has(id) ? id : null;
}

export async function readDemoLog(): Promise<DemoAction[]> {
  const jar = await cookies();
  const parts: string[] = [];
  for (let i = 0; i < MAX_CHUNKS; i++) {
    const v = jar.get(`${LOG_COOKIE}${i}`)?.value;
    if (!v) break;
    parts.push(v);
  }
  return decodeLog(parts);
}

async function cookieOptions() {
  const h = await headers();
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: (h.get("x-forwarded-proto") ?? "") === "https",
    maxAge: 60 * 60 * 24 * 30,
  };
}

/** Returns false when the log no longer fits (the visitor should reset). */
export async function writeDemoLog(log: DemoAction[]): Promise<boolean> {
  const parts = encodeLog(log);
  if (parts.length > MAX_CHUNKS || log.length > MAX_ACTIONS) return false;
  const jar = await cookies();
  const opts = await cookieOptions();
  for (let i = 0; i < MAX_CHUNKS; i++) {
    if (parts[i]) jar.set(`${LOG_COOKIE}${i}`, parts[i]!, opts);
    else jar.delete(`${LOG_COOKIE}${i}`);
  }
  return true;
}

export async function startDemo(userId: string) {
  const jar = await cookies();
  jar.set(DEMO_USER_COOKIE, userId, await cookieOptions());
}

export async function clearDemo(keepUser = false) {
  const jar = await cookies();
  for (let i = 0; i < MAX_CHUNKS; i++) jar.delete(`${LOG_COOKIE}${i}`);
  if (!keepUser) jar.delete(DEMO_USER_COOKIE);
}
