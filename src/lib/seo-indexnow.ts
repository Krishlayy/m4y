import sitemap from "@/app/sitemap";
import { getSiteUrl } from "@/lib/site-url";

const INDEXNOW_KEY = "m4yworldindexnow2026";

/**
 * Collects every canonical URL from the site's dynamic sitemap plus AI/LLM discovery files.
 */
export function getIndexableUrls(): string[] {
  const siteUrl = getSiteUrl();
  const entries = sitemap();
  const urls = new Set(entries.map((entry) => entry.url));

  urls.add(`${siteUrl}/llms.txt`);
  urls.add(`${siteUrl}/llms-full.txt`);
  urls.add(`${siteUrl}/ai-summary.json`);
  urls.add(`${siteUrl}/.well-known/brand.json`);

  return Array.from(urls);
}

/**
 * Submits M4Y's URLs to IndexNow (Bing, Microsoft Copilot, ChatGPT Search / OAI-SearchBot, DuckDuckGo).
 */
export async function submitAllUrlsToIndexNow(): Promise<{
  ok: boolean;
  status: number;
  submittedCount: number;
  host: string;
  keyLocation: string;
  error?: string;
}> {
  const siteUrl = getSiteUrl();
  const parsed = new URL(siteUrl);
  const keyLocation = `${siteUrl}/${INDEXNOW_KEY}.txt`;
  const urlList = getIndexableUrls();

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: parsed.hostname,
        key: INDEXNOW_KEY,
        keyLocation,
        urlList,
      }),
    });

    const responseText = res.ok ? "" : await res.text().catch(() => "");
    return {
      ok: res.ok,
      status: res.status,
      submittedCount: urlList.length,
      host: parsed.hostname,
      keyLocation,
      ...(responseText ? { error: responseText } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      submittedCount: urlList.length,
      host: parsed.hostname,
      keyLocation,
      error: err instanceof Error ? err.message : "Network error submitting to IndexNow",
    };
  }
}
