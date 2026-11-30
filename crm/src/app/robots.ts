import type { MetadataRoute } from "next";

/** Hygiene only: access control is the login and the database, not this file. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
