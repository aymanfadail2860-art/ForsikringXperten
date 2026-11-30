import type { NextConfig } from "next";
import path from "node:path";

/**
 * The CRM is an internal tool: never indexed, never cached by intermediaries,
 * never framed. noindex is hygiene, not access control — every page and
 * action checks the staff member's session and role (src/lib/auth.ts), and
 * the database checks it again (Row Level Security, supabase/migrations).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Cache-Control", value: "no-store, max-age=0" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The CRM is its own app inside the website's repository.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  // `pg` is only loaded in the local test mode (CRM_DATA_MODE=localpg).
  // `@electric-sql/pglite` only in the public demo (CRM_DATA_MODE=demo).
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/**": ["./node_modules/@electric-sql/pglite/dist/**"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
