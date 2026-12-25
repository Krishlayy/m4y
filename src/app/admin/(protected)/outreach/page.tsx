import { getOutreachSnapshot } from "@/lib/outreach/store";
import OutreachEngineClient from "@/components/admin/OutreachEngineClient";

export const dynamic = "force-dynamic";

export default function AdminOutreachPage() {
  const snapshot = getOutreachSnapshot();
  const readiness = {
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    googlePlacesConfigured: Boolean(process.env.GOOGLE_PLACES_API_KEY),
    hunterConfigured: Boolean(process.env.HUNTER_API_KEY),
    osmDiscoveryReady: true,
    dailyLimit: Number(process.env.OUTREACH_DAILY_LIMIT || 25),
  };

  return (
    <OutreachEngineClient
      initialProspects={snapshot.prospects}
      initialSentToday={snapshot.sentToday}
      initialSuppressed={snapshot.suppressedCount}
      readiness={readiness}
    />
  );
}
