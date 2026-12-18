"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import RequestTable from "@/components/RequestTable";
import { apiFetch } from "@/lib/api";
import { DONATION_STATUSES, STATUS_LABEL, inputCls } from "@/lib/constants";
import { Loader2, PlusCircle, ChevronLeft, ChevronRight, ClipboardList, Droplets, Search } from "lucide-react";
import { toast } from "sonner";

export default function MyDonationRequestsPage() {
  const { user, loading } = useDashboardUser();
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(null);
  const [myTotal, setMyTotal] = useState(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [fetching, setFetching] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ page: String(page), limit: "9" });
      if (status) q.set("status", status);
      const [data, stats] = await Promise.all([
        apiFetch(`/api/donation-requests/mine?${q}`, { auth: true }),
        apiFetch("/api/dashboard/stats", { auth: true }).catch(() => null),
      ]);
      setRequests(data.requests || []); setPages(data.pages || 1); setTotal(data.total);
      if (stats?.stats) setMyTotal(stats.stats.myRequests);
    } catch (e) { toast.error(e.message || "Failed to load requests."); }
    finally { setFetching(false); }
  }, [user, page, status]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(req) {
    if (!confirm(`Delete the donation request for ${req.recipientName}? This cannot be undone.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}`, { auth: true, method: "DELETE" });
      toast.success("Donation request deleted."); load();
    } catch (e) { toast.error(e.message || "Delete failed."); }
    finally { setBusyId(null); }
  }
  async function handleStatus(req, next) {
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status: next } });
      toast.success(`Request marked as ${next}.`); load();
    } catch (e) { toast.error(e.message || "Status update failed."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  const empty = !fetching && requests.length === 0;

  return (
    <DashboardShell title="My Donation Requests" subtitle="Track every request you have posted — filter by status, edit details, or mark a donation done once it is completed." user={user}>
      {/* Summary strip */}
      <div className="surface mb-5 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-3xl px-6 py-5">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#596579]">Total requests by you</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#172B45]">{myTotal ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#596579]">Showing</p>
          <p className="mt-0.5 text-2xl font-extrabold text-[#172B45]">{total ?? requests.length} <span className="text-sm font-bold text-[#46536A]">matching</span></p>
        </div>
        <Link href="/donation-requests" className="ml-auto hidden items-center gap-2 text-sm font-bold text-[#8D263D] hover:underline md:inline-flex"><Search size={16} /> Browse all pending requests</Link>
      </div>

      {/* Toolbar */}
      <div className="surface mb-5 flex flex-col gap-4 rounded-3xl px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <label htmlFor="status-filter" className="mb-1.5 block text-sm font-bold text-[#172B45]">Filter by status</label>
          <select id="status-filter" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} sm:w-60`} aria-label="Filter by status">
            <option value="">All statuses</option>
            {DONATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <Link href="/dashboard/create-donation-request" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#8D263D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#172B45]"><PlusCircle size={17} /> New Request</Link>
      </div>

      {fetching ? (
        <div className="surface flex items-center justify-center gap-2 rounded-3xl py-16 text-[#46536A]"><Loader2 className="animate-spin" size={20} /> Loading your requests…</div>
      ) : empty ? (
        <div className="surface rounded-3xl px-6 py-14 text-center sm:py-16">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><ClipboardList size={28} /></span>
          <h2 className="mt-5 text-xl font-extrabold text-[#172B45]">{status ? "No requests with this status" : "No donation requests yet"}</h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] leading-relaxed text-[#354052]">
            {status
              ? `You have no ${STATUS_LABEL[status].toLowerCase()} requests. Try another status, or create a new request.`
              : "When you post a donation request it will appear here, where you can track its status and mark it done once the donation is complete."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/create-donation-request" className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#172B45] transition"><PlusCircle size={16} /> Create Donation Request</Link>
            <Link href="/search" className="inline-flex items-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-6 py-3 text-sm font-bold text-[#172B45] hover:border-[#8D263D] transition"><Droplets size={16} className="text-[#8D263D]" /> Find Donors</Link>
          </div>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm font-bold text-[#354052]">
            {requests.length} request{requests.length === 1 ? "" : "s"} on this page{status ? <> · Status: <span className="text-[#8D263D]">{STATUS_LABEL[status]}</span></> : ""}
          </p>
          <RequestTable requests={requests} mode="mine" currentEmail={user.email} onDelete={handleDelete} onStatus={handleStatus} busyId={busyId} />
        </>
      )}

      {pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="surface rounded-xl px-4 py-2.5 text-sm font-bold text-[#172B45] disabled:opacity-40" aria-label="Previous page"><span className="inline-flex items-center gap-1"><ChevronLeft size={16} /> Previous</span></button>
          <span className="text-sm font-bold text-[#172B45]">Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="surface rounded-xl px-4 py-2.5 text-sm font-bold text-[#172B45] disabled:opacity-40" aria-label="Next page"><span className="inline-flex items-center gap-1">Next <ChevronRight size={16} /></span></button>
        </div>
      )}
    </DashboardShell>
  );
}
