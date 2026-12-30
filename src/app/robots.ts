import { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin/", "/admin/*", "/api/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      {
        userAgent: [
          "Googlebot",
          "Google-Extended",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "Perplexity-User",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "Applebot",
          "Applebot-Extended",
          "Meta-ExternalAgent",
          "DuckDuckBot",
        ],
        allow: [
          "/",
          "/llms.txt",
          "/llms-full.txt",
          "/feed.xml",
          "/ai-summary.json",
          "/.well-known/brand.json",
          "/m4yworldindexnow2026.txt",
        ],
        disallow,
      },
    ],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
    host: getSiteUrl(),
  };
}
