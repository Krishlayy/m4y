"use client";

import { useState } from "react";
import {
  Globe,
  Mail,
  Send,
  Search,
  CheckCircle2,
  AlertTriangle,
  Trophy,
  Trash2,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";
import { OutreachProspect, OutreachStatus } from "@/lib/outreach/types";

interface ReadinessState {
  smtpConfigured: boolean;
  googlePlacesConfigured: boolean;
  hunterConfigured: boolean;
  osmDiscoveryReady: boolean;
  dailyLimit: number;
}

const CITY_PRESETS = [
  { city: "Dubai", country: "UAE", industry: "Dental Clinic" },
  { city: "London", country: "UK", industry: "Real Estate" },
  { city: "New York", country: "USA", industry: "Restaurant" },
  { city: "Singapore", country: "Singapore", industry: "Clinic" },
  { city: "Sydney", country: "Australia", industry: "Cafe" },
];

export default function OutreachEngineClient({
  initialProspects,
  initialSentToday,
  initialSuppressed,
  readiness,
}: {
  initialProspects: OutreachProspect[];
  initialSentToday: number;
  initialSuppressed: number;
  readiness: ReadinessState;
}) {
  const [prospects, setProspects] = useState<OutreachProspect[]>(initialProspects);
  const [sentToday, setSentToday] = useState(initialSentToday);
  const [suppressedCount, setSuppressedCount] = useState(initialSuppressed);

  // Discovery form
  const [city, setCity] = useState("London");
  const [country, setCountry] = useState("UK");
  const [industry, setIndustry] = useState("Dental Clinic");
  const [limit, setLimit] = useState(6);
  const [batchUrls, setBatchUrls] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "ok" | "warn"; text: string } | null>(null);

  // Email preview modal
  const [preview, setPreview] = useState<{
    company: string;
    email: string;
    step: number;
    subject: string;
    text: string;
  } | null>(null);

  const syncSnapshot = (snap?: {
    prospects: OutreachProspect[];
    sentToday: number;
    suppressedCount: number;
  }) => {
    if (!snap) return;
    setProspects(snap.prospects);
    setSentToday(snap.sentToday);
    setSuppressedCount(snap.suppressedCount);
  };

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction("discover");
    setBanner(null);
    try {
      const res = await fetch("/api/admin/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "discover", city, country, industry, limit }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Discovery failed");
      syncSnapshot(json.snapshot);
      setBanner({
        type: "ok",
        text: `Scanned ${json.scannedSites} international websites (${json.sourceUsed}) — added ${json.added} MX-checked targets (${json.skipped} duplicates skipped).`,
      });
    } catch (err) {
      setBanner({
        type: "warn",
        text: err instanceof Error ? err.message : "Discovery error",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAuditBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = batchUrls
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length === 0) return;

    setBusyAction("audit");
    setBanner(null);
    try {
      const res = await fetch("/api/admin/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "audit_urls", urls, country, industry }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Audit failed");
      syncSnapshot(json.snapshot);
      setBatchUrls("");
      setBanner({
        type: "ok",
        text: `Audited ${json.scannedSites} websites, extracted ${json.emailsExtracted} emails, added ${json.added} targets.`,
      });
    } catch (err) {
      setBanner({
        type: "warn",
        text: err instanceof Error ? err.message : "Batch audit error",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePreview = async (p: OutreachProspect) => {
    const nextStep = Math.min(3, p.sequenceStep + 1) as 1 | 2 | 3;
    const res = await fetch("/api/admin/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preview_email", id: p.id, step: nextStep }),
    });
    const json = await res.json();
    if (res.ok && json.mail) {
      setPreview({
        company: p.company,
        email: p.email,
        step: nextStep,
        subject: json.mail.subject,
        text: json.mail.text,
      });
    }
  };

  const handleSend = async (prospectIds?: string[]) => {
    setBusyAction("send");
    setBanner(null);
    try {
      const res = await fetch("/api/admin/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_due", prospectIds, maxSend: 10 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Send failed");
      syncSnapshot(json.snapshot);
      const sum = json.summary;
      if (sum?.reason === "SMTP_NOT_CONFIGURED") {
        setBanner({
          type: "warn",
          text: "SMTP credentials (SMTP_USER / SMTP_PASS) are not configured in .env yet. Preview emails cleanly below and add your Gmail App Password / Resend SMTP when ready to dispatch.",
        });
      } else {
        setBanner({
          type: "ok",
          text: `Outreach run complete: ${sum?.sent ?? 0} sent, ${sum?.skipped ?? 0} skipped (${sum?.reason || "due sequence executed"}).`,
        });
      }
    } catch (err) {
      setBanner({
        type: "warn",
        text: err instanceof Error ? err.message : "Send batch error",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleStatus = async (id: string, status: OutreachStatus, dealValueUsd?: number) => {
    const res = await fetch("/api/admin/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_status", id, status, dealValueUsd }),
    });
    const json = await res.json();
    if (res.ok) syncSnapshot(json.snapshot);
  };

  const handleDelete = async (id: string) => {
    const res = await fetch("/api/admin/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    const json = await res.json();
    if (res.ok) syncSnapshot(json.snapshot);
  };

  const wonCount = prospects.filter((p) => p.status === "CUSTOMER_WON").length;
  const repliedCount = prospects.filter((p) => p.status === "REPLIED").length;
  const mxValidCount = prospects.filter((p) => p.mxVerified).length;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 bg-black text-[#FFD700] font-mono text-[10px] font-black uppercase tracking-widest mb-2">
            AUTOMATED CLIENT CLOSING ENGINE
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tight text-black">
            International Outreach
          </h1>
          <p className="text-xs font-bold text-black/70 mt-1">
            Discovers international businesses, audits live websites for conversion leaks, verifies MX domains &amp; dispatches 48H Prototype pitches.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={busyAction !== null}
          className="inline-flex items-center justify-center gap-2 bg-[#FF3B00] text-white px-5 py-3 border-4 border-black font-black text-xs uppercase tracking-wider shadow-[5px_5px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          {busyAction === "send" ? "Dispatching Batch..." : "Run Automated Follow-Ups"}
        </button>
      </div>

      {/* Readiness & Quota Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
          <p className="font-mono text-[10px] uppercase font-bold text-black/60">Discovery</p>
          <p className="text-base font-black mt-1 text-emerald-700">
            OSM Active {readiness.googlePlacesConfigured ? "+ Places" : ""}
          </p>
        </div>
        <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
          <p className="font-mono text-[10px] uppercase font-bold text-black/60">SMTP Mailer</p>
          <p className={`text-base font-black mt-1 ${readiness.smtpConfigured ? "text-emerald-700" : "text-[#FF3B00]"}`}>
            {readiness.smtpConfigured ? "Connected" : "Needs SMTP .env"}
          </p>
        </div>
        <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
          <p className="font-mono text-[10px] uppercase font-bold text-black/60">MX Verified</p>
          <p className="text-2xl font-black mt-0.5">{mxValidCount}</p>
        </div>
        <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
          <p className="font-mono text-[10px] uppercase font-bold text-black/60">Sent Today</p>
          <p className="text-2xl font-black mt-0.5">
            {sentToday} / {readiness.dailyLimit}
          </p>
        </div>
        <div className="bg-[#FFD700] border-4 border-black p-4 shadow-[4px_4px_0_#000]">
          <p className="font-mono text-[10px] uppercase font-bold text-black/70">Won / Replied</p>
          <p className="text-2xl font-black mt-0.5">
            {wonCount} <span className="text-sm font-bold">/ {repliedCount}</span>
          </p>
        </div>
      </div>

      {banner && (
        <div
          className={`p-4 border-4 border-black font-bold text-xs flex items-center justify-between gap-4 shadow-[4px_4px_0_#000] ${
            banner.type === "ok" ? "bg-[#D0E5FF]" : "bg-[#FFF8E7]"
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#FF3B00] shrink-0" />
            )}
            {banner.text}
          </span>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Two Discovery Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Panel 1: International Auto-Discovery */}
        <form
          onSubmit={handleDiscover}
          className="bg-white border-4 border-black p-6 shadow-[6px_6px_0_#000] flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b-4 border-black pb-3">
            <h2 className="font-black uppercase tracking-wider text-sm flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#0044FF]" />
              1. Find International Businesses &amp; Audit
            </h2>
            <span className="font-mono text-[10px] bg-black text-[#FFD700] px-2 py-0.5 font-bold">
              AUTO EXTRACT
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CITY_PRESETS.map((p) => (
              <button
                key={p.city}
                type="button"
                onClick={() => {
                  setCity(p.city);
                  setCountry(p.country);
                  setIndustry(p.industry);
                }}
                className="px-2.5 py-1 border-2 border-black bg-[#F4F4F5] hover:bg-[#FFD700] font-mono text-[10px] font-bold uppercase cursor-pointer"
              >
                {p.city} · {p.industry}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Dubai)"
              className="border-2 border-black px-3 py-2 text-sm font-bold bg-[#FFFDF7]"
            />
            <input
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country (e.g. UAE)"
              className="border-2 border-black px-3 py-2 text-sm font-bold bg-[#FFFDF7]"
            />
            <input
              type="text"
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Industry (e.g. Dental)"
              className="border-2 border-black px-3 py-2 text-sm font-bold bg-[#FFFDF7]"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <label className="font-mono text-xs font-bold flex items-center gap-2">
              Target Count:
              <input
                type="number"
                min={1}
                max={15}
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value) || 5)}
                className="w-16 border-2 border-black px-2 py-1 text-center font-bold"
              />
            </label>

            <button
              type="submit"
              disabled={busyAction !== null}
              className="inline-flex items-center gap-2 bg-black text-[#FFD700] px-4 py-2.5 border-2 border-black font-black text-xs uppercase tracking-wider cursor-pointer hover:bg-[#0044FF] hover:text-white transition-colors disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              {busyAction === "discover" ? "Scanning Sites..." : "Discover & Extract Emails"}
            </button>
          </div>
        </form>

        {/* Panel 2: Direct International Domain / URL Batch Scanner */}
        <form
          onSubmit={handleAuditBatch}
          className="bg-white border-4 border-black p-6 shadow-[6px_6px_0_#000] flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b-4 border-black pb-3">
            <h2 className="font-black uppercase tracking-wider text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#FF3B00]" />
              2. Scan Target Company Websites (Batch)
            </h2>
            <span className="font-mono text-[10px] bg-[#D0E5FF] border border-black px-2 py-0.5 font-bold">
              SSRF SAFE + MX CHECK
            </span>
          </div>

          <textarea
            rows={3}
            value={batchUrls}
            onChange={(e) => setBatchUrls(e.target.value)}
            placeholder={"Paste international company domains (one per line or comma-separated):\nhttps://example-clinic.co.uk\nhttps://luxury-realty.ae"}
            className="w-full border-2 border-black p-3 text-xs font-mono bg-[#FFFDF7] resize-none"
          />

          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-black/60">
              Suppressed opt-outs: {suppressedCount}
            </span>
            <button
              type="submit"
              disabled={busyAction !== null || !batchUrls.trim()}
              className="inline-flex items-center gap-2 bg-[#FFD700] text-black px-4 py-2.5 border-2 border-black font-black text-xs uppercase tracking-wider cursor-pointer hover:bg-black hover:text-white transition-colors disabled:opacity-50"
            >
              <Mail className="w-4 h-4" />
              {busyAction === "audit" ? "Auditing..." : "Audit Sites & Queue"}
            </button>
          </div>
        </form>
      </div>

      {/* Pipeline Table */}
      <div className="bg-white border-4 border-black shadow-[6px_6px_0_#000] overflow-x-auto">
        <div className="p-4 border-b-4 border-black bg-black text-white flex items-center justify-between">
          <span className="font-black uppercase tracking-widest text-xs">
            Outreach Conversion Queue ({prospects.length})
          </span>
          <span className="font-mono text-[10px] text-[#FFD700]">
            HIGHEST OPPORTUNITY SCORE FIRST
          </span>
        </div>

        {prospects.length === 0 ? (
          <div className="p-10 text-center text-sm font-bold text-black/60">
            No prospects queued yet. Pick a city preset above and click{" "}
            <span className="text-black underline">Discover &amp; Extract Emails</span> or paste target domains.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-4 border-black bg-[#F4F4F5] font-mono uppercase text-[10px]">
                <th className="p-3">Company / Market</th>
                <th className="p-3">Verified Email</th>
                <th className="p-3">Site Audit Leaks</th>
                <th className="p-3">Step / Status</th>
                <th className="p-3 text-right">Closing Actions</th>
              </tr>
            </thead>
            <tbody>
              {prospects.map((p) => (
                <tr key={p.id} className="border-b-2 border-black/15 hover:bg-[#FFFDF4]">
                  <td className="p-3 align-top">
                    <div className="font-black text-sm">{p.company}</div>
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[11px] text-[#0044FF] underline"
                    >
                      {p.domain}
                    </a>
                    <div className="font-mono text-[10px] text-black/55 mt-0.5">
                      {p.city ? `${p.city}, ` : ""}{p.country} · Score {p.opportunityScore}/100
                    </div>
                  </td>
                  <td className="p-3 align-top font-mono">
                    <div className="font-bold">{p.email}</div>
                    <span
                      className={`inline-block mt-1 px-1.5 py-0.5 text-[10px] font-bold border border-black ${
                        p.mxVerified ? "bg-emerald-200" : "bg-red-200"
                      }`}
                    >
                      {p.mxVerified ? "MX VALID ✓" : "NO MX"}
                    </span>
                  </td>
                  <td className="p-3 align-top max-w-xs">
                    <ul className="space-y-1 text-[11px] font-medium text-black/80">
                      {p.auditFindings.slice(0, 2).map((f) => (
                        <li key={f}>• {f}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="p-3 align-top">
                    <span className="inline-block px-2 py-0.5 border-2 border-black font-mono text-[10px] font-black bg-[#FFD700]">
                      {p.status} · S{p.sequenceStep}/3
                    </span>
                  </td>
                  <td className="p-3 align-top text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePreview(p)}
                        title="Preview Audit Pitch"
                        className="p-1.5 border-2 border-black bg-white hover:bg-[#D0E5FF] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSend([p.id])}
                        title="Send Next Sequence Email"
                        className="p-1.5 border-2 border-black bg-black text-white hover:bg-[#FF3B00] cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatus(p.id, "CUSTOMER_WON", 1500)}
                        title="Mark Customer Won"
                        className="p-1.5 border-2 border-black bg-emerald-300 hover:bg-emerald-400 cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        title="Remove"
                        className="p-1.5 border-2 border-black bg-white hover:bg-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Email Pitch Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black shadow-[10px_10px_0_#000] max-w-2xl w-full p-6">
            <div className="flex items-center justify-between border-b-4 border-black pb-3 mb-4">
              <div>
                <p className="font-mono text-[10px] uppercase font-bold text-[#FF3B00]">
                  SEQUENCE STEP {preview.step} · CAN-SPAM + 1-CLICK OPT-OUT
                </p>
                <h3 className="font-black text-lg">{preview.company} ({preview.email})</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="p-1.5 border-2 border-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-mono text-xs font-bold bg-[#F4F4F5] border-2 border-black p-2.5 mb-3">
              SUBJECT: {preview.subject}
            </p>
            <pre className="whitespace-pre-wrap font-mono text-xs bg-[#FFFDF7] border-2 border-black p-4 max-h-80 overflow-y-auto">
              {preview.text}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
