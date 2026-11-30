import { NextResponse, type NextRequest } from "next/server";
import { getSessionClient } from "@/lib/supabase";

/** Return from a Supabase e-mail link ("Glemt adgangskode"). */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";
  const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const go = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path } });
  if (!code) return go("/login?fejl=link");
  const supabase = await getSessionClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return go("/login?fejl=link");
  return go(safe);
}
