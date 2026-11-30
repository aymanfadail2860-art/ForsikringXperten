import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * First gate: no session, no CRM page. Keeps the Supabase session cookie
 * fresh as well.
 *
 * This is not the access control. Every page and action asks the database
 * who the caller is (crm_me) and whether they are active staff, and the
 * database enforces the same rules again on every read and write.
 */
const PUBLIC = [/^\/login$/, /^\/auth\//, /^\/robots\.txt$/];

export default async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC.some((re) => re.test(path));
  let response = NextResponse.next({ request });

  let signedIn = false;
  if (process.env.CRM_DATA_MODE === "localpg" && !process.env.VERCEL) {
    signedIn = Boolean(request.cookies.get("crm_local_session")?.value);
  } else {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key) {
      const supabase = createServerClient(url, key, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
            response = NextResponse.next({ request });
            for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          },
        },
      });
      // getUser() checks the token with Supabase Auth; a forged cookie fails.
      const { data } = await supabase.auth.getUser();
      signedIn = Boolean(data.user);
    }
  }

  if (!signedIn && !isPublic) {
    const login = new URL("/login", request.url);
    if (path !== "/") login.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|brand/|icon.png|apple-icon.png|favicon.ico).*)"],
};
