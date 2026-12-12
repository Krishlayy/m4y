import { prisma } from "@/lib/prisma";
import StatCard from "@/components/admin/StatCard";
import DashboardChart from "@/components/admin/DashboardChart";
import { Users, Inbox, Flame, Trophy, Download } from "lucide-react";
import Link from "next/link";
import { format, startOfDay, subDays } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let totalLeads = 0;
  let newLeads = 0;
  let wonLeads = 0;
  let unreadInquiries = 0;
  let recentLeads: { id: string; name: string; email: string; status: string; createdAt: Date }[] = [];
  let weekDates: Date[] = [];
  let dbError = false;

  const days = Array.from({ length: 7 }, (_, i) => startOfDay(subDays(new Date(), 6 - i)));
  const counts = days.map(() => 0);

  try {
    const since = days[0];
    const [total, fresh, won, unread, recent, weekLeads] = await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.lead.count({ where: { status: "WON" } }),
      prisma.contactInquiry.count({ where: { isRead: false } }),
      prisma.lead.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, email: true, status: true, createdAt: true },
      }),
      prisma.lead.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    ]);
    totalLeads = total;
    newLeads = fresh;
    wonLeads = won;
    unreadInquiries = unread;
    recentLeads = recent;
    weekDates = days;
    for (const l of weekLeads) {
      const idx = days.findLastIndex((d) => l.createdAt >= d);
      if (idx >= 0) counts[idx] += 1;
    }
  } catch (error) {
    console.warn("Dashboard database error:", error);
    dbError = true;
  }

  const chartData = {
    labels: days.map((d) => format(d, "EEE d")),
    values: counts,
  };
  void weekDates;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tight text-black">Overview</h1>
          <p className="text-xs font-bold uppercase tracking-wider text-black/60 mt-1">Leads & inquiries at a glance</p>
        </div>
        <a
          href="/api/admin/export/leads"
          download
          className="inline-flex items-center gap-2 bg-black text-white px-4 py-2.5 border-2 border-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0_#FF5500] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
        >
          <Download className="w-4 h-4" />
          Export Leads CSV
        </a>
      </div>

      {dbError && (
        <div className="bg-[#FFF8E7] border-2 border-black p-4 font-bold text-xs shadow-[3px_3px_0_#FF5500]">
          Database is not reachable right now. Numbers below may be empty; try again in a minute.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard title="Total Leads" value={totalLeads} icon={Users} colorClass="bg-[#FFD700] text-black" />
        <StatCard title="New (to contact)" value={newLeads} icon={Flame} description="Status: NEW" colorClass="bg-white text-black" />
        <StatCard title="Unread Inquiries" value={unreadInquiries} icon={Inbox} colorClass="bg-white text-black" />
        <StatCard title="Won" value={wonLeads} icon={Trophy} colorClass="bg-white text-black" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border-4 border-black hard-shadow p-6">
          <h2 className="text-xl font-black uppercase tracking-widest mb-6 border-b-4 border-black pb-4">
            New leads, last 7 days
          </h2>
          <DashboardChart data={chartData} />
        </div>

        <div className="bg-white border-4 border-black hard-shadow p-6 flex flex-col">
          <h2 className="text-xl font-black uppercase tracking-widest mb-4 border-b-4 border-black pb-4">
            Latest leads
          </h2>
          {recentLeads.length === 0 ? (
            <p className="font-bold text-black/60 text-sm">No leads yet. New submissions appear here instantly.</p>
          ) : (
            <ul className="flex flex-col divide-y-2 divide-black/10">
              {recentLeads.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-[#FFD700]/30 px-1">
                    <span className="min-w-0">
                      <span className="block font-black truncate">{l.name}</span>
                      <span className="block text-xs font-bold text-black/50 truncate">{l.email}</span>
                    </span>
                    <span className="shrink-0 px-2 py-0.5 bg-black text-[#FFD700] text-[10px] font-black uppercase tracking-widest">
                      {l.status.replace("_", " ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/leads" className="mt-auto pt-4 font-black text-xs uppercase tracking-wider underline">
            View all leads
          </Link>
        </div>
      </div>
    </div>
  );
}
