"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import RequestTable from "@/components/RequestTable";
import { apiFetch } from "@/lib/api";
import { DONATION_STATUSES, STATUS_LABEL, inputCls } from "@/lib/constants";
import { Loader2, PlusCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export default function MyDonationRequestsPage() {
  const { user, loading } = useDashboardUser();
  const [requests, setRequests] = useState([]);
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
      const data = await apiFetch(`/api/donation-requests/mine?${q}`, { auth: true });
      setRequests(data.requests || []); setPages(data.pages || 1);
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

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <DashboardShell title="My Donation Requests" user={user}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} sm:w-56`} aria-label="Filter by status">
          <option value="">All statuses</option>
          {DONATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <Link href="/dashboard/create-donation-request" className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-5 py-3 text-sm font-bold text-white hover:bg-[#172B45]"><PlusCircle size={16} /> New Request</Link>
      </div>
      {fetching ? <div className="py-14 text-center text-slate-500">Loading requests…</div> : (
        <RequestTable requests={requests} mode="mine" currentEmail={user.email} onDelete={handleDelete} onStatus={handleStatus} busyId={busyId} />
      )}
      {pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="surface rounded-xl p-2.5 disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={18} /></button>
          <span className="text-sm font-bold text-[#172B45]">Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="surface rounded-xl p-2.5 disabled:opacity-40" aria-label="Next page"><ChevronRight size={18} /></button>
        </div>
      )}
    </DashboardShell>
  );
}
