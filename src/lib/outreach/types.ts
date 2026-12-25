export type OutreachStatus =
  | "DISCOVERED"
  | "AUDITED"
  | "EMAILED"
  | "FOLLOWUP_DUE"
  | "REPLIED"
  | "CUSTOMER_WON"
  | "UNSUBSCRIBED"
  | "BOUNCED";

export interface OutreachProspect {
  id: string;
  company: string;
  domain: string;
  website: string;
  country: string;
  city: string;
  industry: string;
  email: string;
  mxVerified: boolean;
  opportunityScore: number; // 0-100: higher = more conversion gaps M4Y can fix immediately
  auditFindings: string[];
  responseTimeMs: number | null;
  status: OutreachStatus;
  sequenceStep: number; // 0 = not sent, 1 = audit sent, 2 = followup 1, 3 = final breakup
  source: string;
  lastEmailedAt: string | null;
  nextFollowUpAt: string | null;
  notes: string;
  dealValueUsd?: number;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachStoreData {
  prospects: OutreachProspect[];
  suppressedEmails: string[];
  sentLog: {
    date: string; // YYYY-MM-DD
    count: number;
  }[];
}

export interface DiscoveryParams {
  city: string;
  country: string;
  industry: string;
  limit?: number;
}
