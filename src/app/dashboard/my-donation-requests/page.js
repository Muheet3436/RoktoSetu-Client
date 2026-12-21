"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import RequestTable from "@/components/RequestTable";
import Pagination, { DEFAULT_PAGE_SIZE } from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import { DONATION_STATUSES, STATUS_LABEL } from "@/lib/constants";
import { Loader2, PlusCircle, ClipboardList, Droplets } from "lucide-react";
import { toast } from "sonner";

export default function MyDonationRequestsPage() {
  const { user, loading } = useDashboardUser();
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(null);
  const [counts, setCounts] = useState({ all: null, pending: 0, inprogress: 0, done: 0, canceled: 0 });
  const [status, setStatus] = useState("");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [fetching, setFetching] = useState(true);

  const load = useCallback(async () => {
    if (!user || user.status === "blocked") return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(pageSize) });
      if (status) q.set("status", status);
      const [data, stats] = await Promise.all([
        apiFetch(`/api/donation-requests/mine?${q}`, { auth: true }),
        apiFetch("/api/dashboard/stats", { auth: true }).catch(() => null),
      ]);
      setRequests(data.requests || []); setPages(data.pages || 1); setTotal(data.total);
      if (stats?.stats) setCounts({ all: stats.stats.myRequests, ...(stats.stats.myByStatus || {}) });
    } catch (e) { if (e?.name !== "AbortError") toast.error(e.message || "Failed to load requests."); }
    finally { setFetching(false); }
  }, [user, page, pageSize, status]);

  useEffect(() => { load(); }, [load]);

  // After a mutation, never strand the user on an emptied page.
  function reloadAfterMutation() {
    if (requests.length <= 1 && page > 1) setPage(page - 1);
    else load();
  }

  async function handleDelete(req) {
    if (!confirm(`Delete the donation request for ${req.recipientName}? This cannot be undone.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}`, { auth: true, method: "DELETE" });
      toast.success("Donation request deleted."); reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Delete failed."); }
    finally { setBusyId(null); }
  }
  async function handleReopen(req) {
    if (!confirm("The previous donor cancelled this donation. Does the recipient still need blood? Reopening will make this request available to other donors.")) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/reopen`, { auth: true, method: "POST", body: {} });
      toast.success("Donation request reopened successfully."); reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Failed to reopen donation request."); }
    finally { setBusyId(null); }
  }
  async function handleStatus(req, next) {
    const label = STATUS_LABEL[next] || next;
    if (!confirm(`Mark the donation request for ${req.recipientName} as ${label}? This cannot be undone.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status: next } });
      toast.success(`Request marked as ${label.toLowerCase()}.`); reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Status update failed."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  const empty = !fetching && requests.length === 0;

  return (
    <DashboardShell title="My Donation Requests" subtitle="Track and manage the donation requests you have created." user={user}>
      {/* Status filters + New Request */}
      <div className="surface mb-5 rounded-3xl px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
            <button
              type="button"
              onClick={() => { setStatus(""); setPage(1); }}
              aria-pressed={status === ""}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${status === "" ? "bg-[#8D263D] text-white shadow-sm" : "border border-[#DCE3EA] bg-white text-[#26364A] hover:bg-[#F1E8EB] hover:text-[#8D263D]"}`}
            >
              All
              <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${status === "" ? "bg-white/25 text-white" : "bg-[#F1E8EB] text-[#8D263D]"}`}>{counts.all ?? "—"}</span>
            </button>
            {DONATION_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setStatus(s); setPage(1); }}
                aria-pressed={status === s}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${status === s ? "bg-[#8D263D] text-white shadow-sm" : "border border-[#DCE3EA] bg-white text-[#26364A] hover:bg-[#F1E8EB] hover:text-[#8D263D]"}`}
              >
                {STATUS_LABEL[s]}
                <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${status === s ? "bg-white/25 text-white" : "bg-[#F1E8EB] text-[#8D263D]"}`}>{counts[s] ?? 0}</span>
              </button>
            ))}
          </div>
          <Link href="/dashboard/create-donation-request" className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#172B45]"><PlusCircle size={17} /> New Request</Link>
        </div>
        <p className="mt-3 text-sm font-semibold text-[#46536A]" aria-live="polite">
          Showing <span className="font-extrabold text-[#172B45]">{total ?? requests.length}</span> {total === 1 ? "request" : "requests"}
          {status ? <> with status <span className="font-extrabold text-[#8D263D]">{STATUS_LABEL[status]}</span></> : " in total"}
        </p>
      </div>

      {fetching ? (
        <div className="surface flex items-center justify-center gap-2 rounded-3xl py-16 text-[#46536A]"><Loader2 className="animate-spin" size={20} /> Loading your requests…</div>
      ) : empty ? (
        <div className="surface rounded-3xl px-6 py-14 text-center sm:py-16">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><ClipboardList size={28} /></span>
          <h2 className="mt-5 text-xl font-extrabold text-[#172B45]">No donation requests found.</h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] leading-relaxed text-[#354052]">
            {status
              ? `You have no ${STATUS_LABEL[status].toLowerCase()} requests. Try another status filter, or create a new request.`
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
          <RequestTable requests={requests} mode="mine" currentEmail={user.email} onDelete={handleDelete} onStatus={handleStatus} onReopen={handleReopen} busyId={busyId} />
        </>
      )}

      <Pagination
        page={page} totalPages={pages} totalItems={total ?? 0} pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        noun="requests" disabled={fetching}
      />
    </DashboardShell>
  );
}
