import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Suppress the lockfile workspace root warning
  turbopack: {
    root: __dirname,
  },

  // Performance: compress responses
  compress: true,

  // Image optimisation
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
  },

  // Reduce bundle size — strip console in production
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },

  async redirects() {
    return [
      {
        source: "/services/meta-ads",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/services/post-designs",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/blog/high-converting-post-designs-meta-ads",
        destination: "/blog/custom-saas-internal-software-architecture-guide",
        permanent: true,
      },
      {
        source: "/blog/global-ai-engineering-plus-meta-ads-agency-guide",
        destination: "/blog/why-global-startups-choose-pure-engineering-studios",
        permanent: true,
      },
      {
        source: "/case-studies/meta-ads-post-design-system",
        destination: "/case-studies/custom-saas-billing-portal",
        permanent: true,
      },
    ];
  },

  // Secret admin sign-in URL (set ADMIN_PATH in the environment). Without it
  // there is no way to reach the login page, so the panel stays locked.
  async rewrites() {
    const secret = process.env.ADMIN_PATH?.replace(/^\/+|\/+$/g, "");
    return secret ? [{ source: `/${secret}`, destination: "/admin/login" }] : [];
  },

  // Headers for better caching & security
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Link",
            value:
              '</llms.txt>; rel="alternate"; type="text/plain", </llms-full.txt>; rel="alternate"; type="text/markdown", </ai-summary.json>; rel="alternate"; type="application/json", </sitemap.xml>; rel="sitemap"; type="application/xml"',
          },
        ],
      },
      {
        source: "/(.*)\\.(ico|png|jpg|jpeg|gif|webp|svg|woff2|woff|ttf)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
