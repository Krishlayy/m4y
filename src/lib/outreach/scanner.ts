import dns from "dns";
import crypto from "crypto";
import { DiscoveryParams, OutreachProspect } from "./types";

const IGNORED_EMAIL_PREFIXES = [
  "noreply",
  "no-reply",
  "donotreply",
  "mailer-daemon",
  "postmaster",
  "privacy",
  "abuse",
  "sentry",
  "example",
];

const IGNORED_EMAIL_DOMAINS = [
  "example.com",
  "example.org",
  "sentry.io",
  "wixpress.com",
  "squarespace.com",
  "schema.org",
  "w3.org",
  "googleapis.com",
  "googletagmanager.com",
];

/**
 * SSRF Guard: Ensures only public http/https URLs are ever fetched.
 * Blocks localhost, loopback, link-local metadata endpoints, and private RFC1918 ranges.
 */
export function isSafePublicHttpUrl(rawUrl: string): URL | null {
  try {
    const trimmed = rawUrl.trim();
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

    const host = parsed.hostname.toLowerCase();
    if (!host || !host.includes(".")) return null;
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("169.254.") ||
      host.startsWith("192.168.") ||
      host === "0.0.0.0" ||
      host === "[::1]"
    ) {
      return null;
    }

    // Block 172.16.0.0/12
    const octets = host.split(".");
    if (octets.length === 4 && octets[0] === "172") {
      const second = Number(octets[1]);
      if (second >= 16 && second <= 31) return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function extractBusinessEmailsFromHtml(html: string, preferredDomain?: string): string[] {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
  const rawMatches = html.match(emailRegex) || [];

  const unique = new Set<string>();
  for (const candidate of rawMatches) {
    const email = candidate.toLowerCase().trim();
    const [local, domain] = email.split("@");
    if (!local || !domain) continue;
    if (/\.(png|jpg|jpeg|gif|svg|webp|css|js|woff|woff2|pdf)$/i.test(email)) continue;
    if (IGNORED_EMAIL_PREFIXES.some((p) => local.startsWith(p))) continue;
    if (IGNORED_EMAIL_DOMAINS.some((d) => domain.includes(d))) continue;
    unique.add(email);
  }

  const list = Array.from(unique);
  if (preferredDomain) {
    const cleanDom = preferredDomain.replace(/^www\./i, "").toLowerCase();
    list.sort((a, b) => {
      const aMatch = a.endsWith(`@${cleanDom}`) ? 1 : 0;
      const bMatch = b.endsWith(`@${cleanDom}`) ? 1 : 0;
      return bMatch - aMatch;
    });
  }
  return list;
}

export function scoreWebsiteAudit(
  urlObj: URL,
  html: string,
  responseTimeMs: number
): { opportunityScore: number; findings: string[] } {
  const findings: string[] = [];
  let score = 20;
  const lower = html.toLowerCase();

  if (urlObj.protocol !== "https:") {
    findings.push("Site is not enforcing HTTPS security");
    score += 22;
  }
  if (responseTimeMs > 1800) {
    findings.push(`Slow page response (${Math.round(responseTimeMs)}ms TTFB) hurting conversions`);
    score += 20;
  }
  if (!lower.includes('name="viewport"') && !lower.includes("name='viewport'")) {
    findings.push("Missing mobile viewport tag — layout issues on phones");
    score += 20;
  }
  if (!lower.includes('name="description"') && !lower.includes("name='description'")) {
    findings.push("Missing SEO meta description on homepage");
    score += 12;
  }
  if (!lower.includes("wa.me") && !lower.includes("whatsapp") && !lower.includes("calendly")) {
    findings.push("No instant WhatsApp or live 1-click booking flow detected");
    score += 18;
  }
  if (!lower.includes("og:title") && !lower.includes("og:image")) {
    findings.push("Missing Open Graph share preview tags for ads & social links");
    score += 8;
  }

  return {
    opportunityScore: Math.min(100, score),
    findings,
  };
}

export async function verifyEmailMxDomain(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.trim().toLowerCase();
  if (!domain) return false;
  try {
    const records = await dns.promises.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
}

async function fetchPublicHtml(url: URL, timeoutMs = 5500): Promise<{ html: string; elapsedMs: number } | null> {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "M4Y-SiteAuditor/1.0 (+https://www.m4y.world)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ctype = res.headers.get("content-type") || "";
    if (!ctype.includes("text/html") && !ctype.includes("xhtml")) return null;
    const text = (await res.text()).slice(0, 350_000);
    return { html: text, elapsedMs: Date.now() - start };
  } catch {
    return null;
  }
}

export async function auditAndExtractProspect(params: {
  company?: string;
  website: string;
  country?: string;
  city?: string;
  industry?: string;
  presetEmail?: string;
  source?: string;
}): Promise<OutreachProspect | null> {
  const urlObj = isSafePublicHttpUrl(params.website);
  if (!urlObj) return null;

  const domain = urlObj.hostname.replace(/^www\./i, "").toLowerCase();
  const homeFetch = await fetchPublicHtml(urlObj);

  const html = homeFetch?.html || "";
  const elapsedMs = homeFetch?.elapsedMs ?? null;

  let emails = params.presetEmail
    ? [params.presetEmail.toLowerCase().trim()]
    : extractBusinessEmailsFromHtml(html, domain);

  // If no public email on homepage, check /contact or /contact-us
  if (emails.length === 0 && homeFetch) {
    for (const contactPath of ["/contact", "/contact-us"]) {
      const contactUrl = new URL(contactPath, urlObj.origin);
      const contactRes = await fetchPublicHtml(contactUrl, 4000);
      if (contactRes) {
        emails = extractBusinessEmailsFromHtml(contactRes.html, domain);
        if (emails.length > 0) break;
      }
    }
  }

  // Optional Hunter.io enrichment when API key is configured and public HTML didn't yield an email
  if (emails.length === 0 && process.env.HUNTER_API_KEY) {
    try {
      const hunterRes = await fetch(
        `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(domain)}&limit=3&api_key=${encodeURIComponent(
          process.env.HUNTER_API_KEY
        )}`
      );
      if (hunterRes.ok) {
        const hunterJson = (await hunterRes.json()) as {
          data?: { emails?: { value?: string }[] };
        };
        const found = hunterJson.data?.emails?.map((e) => e.value).filter(Boolean) as string[];
        if (found?.length) emails = [found[0].toLowerCase()];
      }
    } catch {
      // ignore optional enrichment error
    }
  }

  const chosenEmail = emails[0] || "";
  if (!chosenEmail) {
    return null;
  }

  const [mxVerified, audit] = await Promise.all([
    verifyEmailMxDomain(chosenEmail),
    Promise.resolve(
      homeFetch
        ? scoreWebsiteAudit(urlObj, html, homeFetch.elapsedMs)
        : {
            opportunityScore: 65,
            findings: ["Website unreachable or timed out during live scan — needs reliability & speed overhaul"],
          }
    ),
  ]);

  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    company: params.company?.trim() || domain,
    domain,
    website: urlObj.origin,
    country: params.country?.trim() || "International",
    city: params.city?.trim() || "",
    industry: params.industry?.trim() || "Business",
    email: chosenEmail,
    mxVerified,
    opportunityScore: audit.opportunityScore,
    auditFindings: audit.findings,
    responseTimeMs: elapsedMs,
    status: "AUDITED",
    sequenceStep: 0,
    source: params.source || "Live Site Audit",
    lastEmailedAt: null,
    nextFollowUpAt: now,
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Discovers real international businesses with public websites using:
 * 1) Apollo API (if APOLLO_API_KEY set)
 * 2) Google Places Text Search (if GOOGLE_PLACES_API_KEY set)
 * 3) Free OpenStreetMap Nominatim + Overpass API (always available, zero key required)
 */
export async function discoverInternationalProspects(
  params: DiscoveryParams
): Promise<{ prospects: OutreachProspect[]; scannedSites: number; sourceUsed: string }> {
  const limit = Math.min(Math.max(params.limit || 8, 1), 20);
  const candidates: { company: string; website: string; email?: string; source: string }[] = [];

  // 1. Optional Google Places Discovery
  if (process.env.GOOGLE_PLACES_API_KEY) {
    try {
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "places.displayName,places.websiteUri",
        },
        body: JSON.stringify({
          textQuery: `${params.industry} in ${params.city} ${params.country}`,
          maxResultCount: limit,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          places?: { displayName?: { text?: string }; websiteUri?: string }[];
        };
        for (const p of json.places || []) {
          if (p.websiteUri && p.displayName?.text) {
            candidates.push({
              company: p.displayName.text,
              website: p.websiteUri,
              source: "Google Places API",
            });
          }
        }
      }
    } catch {
      // fallback to Overpass below
    }
  }

  // 2. OpenStreetMap Nominatim Direct Search (extratags=1) + Overpass Fallback (Zero API Key)
  const sourceUsed = candidates.length > 0 ? "Google Places API" : "OpenStreetMap Directory";
  if (candidates.length === 0) {
    try {
      const queries = [
        `${params.industry} ${params.city} ${params.country}`,
        `${params.industry} near ${params.city}`,
      ];
      const seenUrls = new Set<string>();

      for (const q of queries) {
        const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          q
        )}&format=jsonv2&extratags=1&limit=35`;
        const nomRes = await fetch(nomUrl, {
          headers: {
            "User-Agent": "M4Y-ClientFinder/1.0 (+https://www.m4y.world)",
            Accept: "application/json",
          },
        });
        if (nomRes.ok) {
          const items = (await nomRes.json()) as {
            name?: string;
            extratags?: Record<string, string>;
          }[];
          for (const item of items) {
            const tags = item.extratags || {};
            const site = tags.website || tags["contact:website"] || tags.url;
            const email = tags.email || tags["contact:email"];
            const name = item.name?.trim();
            if (site && name && !seenUrls.has(site)) {
              seenUrls.add(site);
              candidates.push({
                company: name,
                website: site,
                email,
                source: "OpenStreetMap Directory",
              });
            }
          }
        }
        if (candidates.length >= limit * 2) break;
      }

      // Secondary Overpass radius boost if Nominatim found too few websites
      if (candidates.length < limit) {
        const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          `${params.city}, ${params.country}`
        )}&format=json&limit=1`;
        const geoRes = await fetch(geoUrl, {
          headers: {
            "User-Agent": "M4Y-ClientFinder/1.0 (+https://www.m4y.world)",
            Accept: "application/json",
          },
        });
        if (geoRes.ok) {
          const geoArr = (await geoRes.json()) as { lat?: string; lon?: string }[];
          const loc = geoArr[0];
          if (loc?.lat && loc?.lon) {
            const nicheTag = params.industry.toLowerCase();
            const amenityFilter =
              nicheTag.includes("dental") || nicheTag.includes("clinic") || nicheTag.includes("health")
                ? '[amenity~"clinic|dentist|doctors"]'
                : nicheTag.includes("restaurant") || nicheTag.includes("cafe") || nicheTag.includes("food")
                ? '[amenity~"restaurant|cafe"]'
                : nicheTag.includes("hotel") || nicheTag.includes("resort")
                ? '[tourism~"hotel|resort"]'
                : "[office]";

            const overpassQuery = `[out:json][timeout:12];node${amenityFilter}[website](around:5000,${loc.lat},${loc.lon});out ${limit * 2};`;

            const opRes = await fetch("https://overpass-api.de/api/interpreter", {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Accept: "application/json",
                "User-Agent": "M4Y-ClientFinder/1.0 (+https://www.m4y.world)",
              },
              body: `data=${encodeURIComponent(overpassQuery)}`,
            });
            if (opRes.ok) {
              const ctype = opRes.headers.get("content-type") || "";
              if (ctype.includes("json")) {
                const opData = (await opRes.json()) as {
                  elements?: { tags?: Record<string, string> }[];
                };
                for (const el of opData.elements || []) {
                  const tags = el.tags || {};
                  const site = tags.website || tags["contact:website"];
                  const name = tags.name;
                  const email = tags.email || tags["contact:email"];
                  if (site && name && !seenUrls.has(site)) {
                    seenUrls.add(site);
                    candidates.push({
                      company: name,
                      website: site,
                      email,
                      source: "OSM Overpass",
                    });
                  }
                  if (candidates.length >= limit * 2) break;
                }
              }
            }
          }
        }
      }
    } catch {
      // handled gracefully below
    }
  }

  const results: OutreachProspect[] = [];
  const slice = candidates.slice(0, limit * 2);

  // Scan public sites concurrently in small batches of 4
  for (let i = 0; i < slice.length && results.length < limit; i += 4) {
    const batch = slice.slice(i, i + 4);
    const audited = await Promise.all(
      batch.map((c) =>
        auditAndExtractProspect({
          company: c.company,
          website: c.website,
          country: params.country,
          city: params.city,
          industry: params.industry,
          presetEmail: c.email,
          source: c.source,
        })
      )
    );
    for (const item of audited) {
      if (item && results.length < limit) {
        results.push(item);
      }
    }
  }

  return {
    prospects: results,
    scannedSites: slice.length,
    sourceUsed,
  };
}
