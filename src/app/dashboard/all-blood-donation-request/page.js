"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import RequestTable from "@/components/RequestTable";
import { apiFetch } from "@/lib/api";
import { DONATION_STATUSES, STATUS_LABEL, inputCls } from "@/lib/constants";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export default function AllBloodDonationRequestPage() {
  const { user, loading } = useDashboardUser();
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [fetching, setFetching] = useState(true);

  const load = useCallback(async () => {
    if (!user || user.status === "blocked") return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ page: String(page), limit: "9" });
      if (status) q.set("status", status);
      const data = await apiFetch(`/api/donation-requests?${q}`, { auth: true });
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
    const label = STATUS_LABEL[next] || next;
    if (!confirm(`Mark the donation request for ${req.recipientName} as ${label}? This cannot be undone.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status: next } });
      toast.success(`Request marked as ${label.toLowerCase()}.`); load();
    } catch (e) { toast.error(e.message || "Status update failed."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;
  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";
  if (!isAdmin && !isVolunteer) return <DashboardShell title="All Donation Requests" user={user}><div className="surface rounded-3xl px-6 py-12 text-center font-semibold text-red-700">Access denied. Admin or volunteer role required.</div></DashboardShell>;

  return (
    <DashboardShell title="All Blood Donation Requests" user={user}>
      <p className="mb-4 text-sm text-[#46536A]">
        {isAdmin ? "Manage every donation request — view, filter, edit content, delete, and update status." : "Volunteers can view, filter and update donation status. Editing content and deleting are restricted to owners and admins."}
      </p>
      <div className="mb-5">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} sm:w-56`} aria-label="Filter by status">
          <option value="">All statuses</option>
          {DONATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      {fetching ? <div className="py-14 text-center text-[#46536A]">Loading requests…</div> : (
        <RequestTable requests={requests} mode={isAdmin ? "admin" : "volunteer"} currentEmail={user.email} onDelete={handleDelete} onStatus={handleStatus} busyId={busyId} />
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
