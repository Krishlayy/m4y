/**
 * Returns the canonical base URL for the site.
 * Matches the live Vercel 200 OK canonical host (https://www.m4y.world) unless overridden.
 */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    // The apex domain 308-redirects to www, so never emit it as canonical.
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "").replace(
      /^https:\/\/m4y\.world$/,
      "https://www.m4y.world",
    );
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "https://www.m4y.world";
}
