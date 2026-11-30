import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { dataMode } from "@/lib/env";
import { getSessionClient } from "@/lib/supabase";
import { LOCAL_COOKIE, localAdminQuery, signLocalSession } from "@/lib/db";

/**
 * One-time links from an administrator (invitation or new password).
 *
 * The link carries a hashed token. Supabase Auth checks it, starts a session
 * and the person goes on to choose a password. A used or expired link fails.
 * The link itself grants no CRM access — the admin_users row does.
 */
/** Same-host redirect: a relative Location keeps the host the person used. */
function go(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path } });
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const fail = go("/login?fejl=link");

  if (dataMode() === "localpg") {
    // Local test mode: the link carries the signed user id.
    const token = url.searchParams.get("local") ?? "";
    const [uid] = token.split(".");
    if (!uid || signLocalSession(uid) !== token) return fail;
    const rows = await localAdminQuery<{ id: string }>("select id from auth.users where id = $1", [uid]);
    if (!rows[0]) return fail;
    const res = go("/velkommen");
    res.cookies.set(LOCAL_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/" });
    return res;
  }

  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  if (!tokenHash || (type !== "invite" && type !== "recovery")) return fail;

  const supabase = await getSessionClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) return fail;
  return go("/velkommen");
}
