import fs from "fs";
import path from "path";
import { OutreachProspect, OutreachStoreData, OutreachStatus } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "outreach_store.json");

function ensureStore(): OutreachStoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: OutreachStoreData = {
        prospects: [],
        suppressedEmails: [],
        sentLog: [],
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<OutreachStoreData>;
    return {
      prospects: Array.isArray(parsed.prospects) ? parsed.prospects : [],
      suppressedEmails: Array.isArray(parsed.suppressedEmails) ? parsed.suppressedEmails : [],
      sentLog: Array.isArray(parsed.sentLog) ? parsed.sentLog : [],
    };
  } catch (err) {
    console.warn("Outreach store read fallback:", err);
    return { prospects: [], suppressedEmails: [], sentLog: [] };
  }
}

function saveStore(data: OutreachStoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function getOutreachSnapshot() {
  const data = ensureStore();
  const today = new Date().toISOString().slice(0, 10);
  const sentToday = data.sentLog.find((l) => l.date === today)?.count || 0;

  return {
    prospects: data.prospects.sort(
      (a, b) => b.opportunityScore - a.opportunityScore || b.createdAt.localeCompare(a.createdAt)
    ),
    suppressedCount: data.suppressedEmails.length,
    sentToday,
  };
}

export function upsertProspects(incoming: OutreachProspect[]): {
  added: number;
  skipped: number;
  total: number;
} {
  const data = ensureStore();
  const suppressedSet = new Set(data.suppressedEmails.map((e) => e.toLowerCase()));
  const existingEmails = new Set(
    data.prospects.map((p) => p.email.toLowerCase()).filter(Boolean)
  );
  const existingDomains = new Set(
    data.prospects.map((p) => p.domain.toLowerCase()).filter(Boolean)
  );

  let added = 0;
  let skipped = 0;

  for (const item of incoming) {
    const cleanEmail = item.email.trim().toLowerCase();
    const cleanDomain = item.domain.trim().toLowerCase();
    if (
      (cleanEmail && (suppressedSet.has(cleanEmail) || existingEmails.has(cleanEmail))) ||
      (!cleanEmail && existingDomains.has(cleanDomain))
    ) {
      skipped += 1;
      continue;
    }

    data.prospects.push(item);
    if (cleanEmail) existingEmails.add(cleanEmail);
    if (cleanDomain) existingDomains.add(cleanDomain);
    added += 1;
  }

  saveStore(data);
  return { added, skipped, total: data.prospects.length };
}

export function updateProspectById(
  id: string,
  patch: Partial<OutreachProspect>
): OutreachProspect | null {
  const data = ensureStore();
  const idx = data.prospects.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  data.prospects[idx] = {
    ...data.prospects[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  saveStore(data);
  return data.prospects[idx];
}

export function deleteProspectById(id: string): boolean {
  const data = ensureStore();
  const next = data.prospects.filter((p) => p.id !== id);
  if (next.length === data.prospects.length) return false;
  data.prospects = next;
  saveStore(data);
  return true;
}

export function suppressEmail(email: string): void {
  const clean = email.trim().toLowerCase();
  if (!clean) return;
  const data = ensureStore();
  if (!data.suppressedEmails.includes(clean)) {
    data.suppressedEmails.push(clean);
  }
  data.prospects = data.prospects.map((p) =>
    p.email.toLowerCase() === clean
      ? { ...p, status: "UNSUBSCRIBED" as OutreachStatus, nextFollowUpAt: null, updatedAt: new Date().toISOString() }
      : p
  );
  saveStore(data);
}

export function isEmailSuppressed(email: string): boolean {
  const clean = email.trim().toLowerCase();
  const data = ensureStore();
  return data.suppressedEmails.includes(clean);
}

export function incrementSentToday(by = 1): number {
  const data = ensureStore();
  const today = new Date().toISOString().slice(0, 10);
  const existing = data.sentLog.find((l) => l.date === today);
  if (existing) {
    existing.count += by;
  } else {
    data.sentLog.push({ date: today, count: by });
  }
  saveStore(data);
  return data.sentLog.find((l) => l.date === today)?.count || by;
}
