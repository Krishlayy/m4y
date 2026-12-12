import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import { LeadStatus, Prisma } from "@prisma/client";
import { Download, Mail, MessageCircle, Phone, Search } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUSES = Object.values(LeadStatus);

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q = "", status = "" } = await searchParams;
  const query = q.trim();
  const activeStatus = STATUSES.find((s) => s === status);

  const where: Prisma.LeadWhereInput = {
    ...(activeStatus ? { status: activeStatus } : {}),
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
            { phone: { contains: query } },
            { company: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  let leads: Awaited<ReturnType<typeof prisma.lead.findMany>> = [];
  let dbError = false;
  try {
    leads = await prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, take: 500 });
  } catch (error) {
    console.warn("Database error loading leads:", error);
    dbError = true;
  }

  const tabHref = (s: string) => {
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (s) p.set("status", s);
    const qs = p.toString();
    return `/admin/leads${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tight">Leads</h1>
          <p className="text-xs font-bold uppercase tracking-wider text-black/60 mt-1">
            {leads.length} shown{activeStatus ? ` · ${activeStatus.replace("_", " ")}` : ""}
          </p>
        </div>
        <a
          href="/api/admin/export/leads"
          download
          className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 border-2 border-black font-black text-sm uppercase tracking-wider shadow-[3px_3px_0_#FF5500] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
        >
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </div>

      <form action="/admin/leads" className="flex gap-2">
        {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Search name, email, phone or company"
            className="w-full pl-9 pr-3 py-3 border-2 border-black font-bold text-sm bg-white focus:outline-none focus:shadow-[4px_4px_0_#FF5500]"
          />
        </div>
        <button className="px-5 border-2 border-black bg-[#FFD700] font-black text-sm uppercase">Search</button>
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {["", ...STATUSES].map((s) => {
          const on = (activeStatus ?? "") === s;
          return (
            <Link
              key={s || "all"}
              href={tabHref(s)}
              className={`shrink-0 px-3 py-1.5 border-2 border-black text-xs font-black uppercase tracking-wider ${
                on ? "bg-black text-[#FFD700]" : "bg-white hover:bg-[#FFD700]"
              }`}
            >
              {s ? s.replace("_", " ") : "All"}
            </Link>
          );
        })}
      </div>

      {dbError && (
        <div className="bg-[#FFF8E7] border-2 border-black p-4 font-bold text-xs shadow-[3px_3px_0_#FF5500]">
          Database is not reachable right now. Submissions are still saved to the backup file; try again shortly.
        </div>
      )}

      <div className="bg-white border-4 border-black hard-shadow overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b-4 border-black bg-gray-50 text-sm uppercase tracking-widest">
              <th className="p-4 font-black">Name</th>
              <th className="p-4 font-black">Contact</th>
              <th className="p-4 font-black">Status</th>
              <th className="p-4 font-black">Source</th>
              <th className="p-4 font-black">Date</th>
              <th className="p-4 font-black">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center font-bold text-gray-500">
                  {query || activeStatus ? "No leads match this filter." : "No leads yet. New submissions appear here instantly."}
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const digits = lead.phone?.replace(/\D/g, "");
                return (
                  <tr key={lead.id} className="border-b-2 border-gray-200 hover:bg-gray-50">
                    <td className="p-4 font-bold">
                      <Link href={`/admin/leads/${lead.id}`} className="hover:underline">{lead.name}</Link>
                      {lead.company && <div className="text-xs font-medium text-gray-500">{lead.company}</div>}
                    </td>
                    <td className="p-4">
                      <div className="text-sm font-bold">{lead.email}</div>
                      {lead.phone && <div className="text-xs text-gray-500">{lead.phone}</div>}
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 bg-black text-[#FFD700] text-xs font-bold uppercase tracking-widest whitespace-nowrap">
                        {lead.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-sm">{lead.source || "Website"}</td>
                    <td className="p-4 font-medium text-sm whitespace-nowrap">
                      {format(new Date(lead.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {digits && (
                          <>
                            <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${lead.name}`} className="p-2 border-2 border-black hover:bg-[#25D366]"><MessageCircle className="w-4 h-4" /></a>
                            <a href={`tel:${lead.phone}`} aria-label={`Call ${lead.name}`} className="p-2 border-2 border-black hover:bg-[#FFD700]"><Phone className="w-4 h-4" /></a>
                          </>
                        )}
                        <a href={`mailto:${lead.email}`} aria-label={`Email ${lead.name}`} className="p-2 border-2 border-black hover:bg-[#FFD700]"><Mail className="w-4 h-4" /></a>
                        <Link href={`/admin/leads/${lead.id}`} className="px-3 py-2 border-2 border-black font-bold text-sm hover:bg-[#FFD700]">View</Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
