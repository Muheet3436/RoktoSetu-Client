"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import { BloodBadge, StatusBadge } from "@/components/RequestTable";
import { apiFetch, formatDate } from "@/lib/api";
import { Loader2, MapPin, Calendar, Hospital, User, Check, X, Eye, HeartPulse, Phone, Copy, Timer } from "lucide-react";
import Pagination, { DEFAULT_PAGE_SIZE } from "@/components/Pagination";
import { toast } from "sonner";
import { donationTargetMs, countdownParts, useNow } from "@/lib/countdown";

function Countdown({ date, time }) {
  const now = useNow();
  const target = donationTargetMs(date, time);
  if (target === null) return null;
  const p = countdownParts(target, now);
  if (p.state === "reached") {
    return (
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#8D263D] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white" role="status">
        <Timer size={14} /> Scheduled Time Reached
      </p>
    );
  }
  if (p.state === "passed") {
    return (
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F1E8EB] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#8D263D] ring-1 ring-[#8D263D]/25" role="status">
        <Timer size={14} /> Scheduled Time Passed
      </p>
    );
  }
  const cell = (v, label) => (
    <span className="flex min-w-14 flex-col items-center rounded-xl bg-[#172B45] px-2 py-1.5 text-white">
      <span className="text-base font-extrabold leading-none tabular-nums">{String(v).padStart(2, "0")}</span>
      <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-[#C7D3E3]">{label}</span>
    </span>
  );
  return (
    <div className="mt-4">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#46536A]"><Timer size={13} className="text-[#8D263D]" /> Donation countdown (Asia/Dhaka)</p>
      <div className="mt-2 flex flex-wrap gap-2" role="timer" aria-label={`Donation scheduled in ${p.days} days, ${p.hours} hours, ${p.minutes} minutes`}>
        {cell(p.days, "Days")}{cell(p.hours, "Hours")}{cell(p.minutes, "Mins")}{cell(p.seconds, "Secs")}
      </div>
    </div>
  );
}

const TABS = [
  { key: "inprogress", label: "In Progress" },
  { key: "done", label: "Completed" },
  { key: "canceled", label: "Cancelled" },
];

const EMPTY_TEXT = {
  inprogress: "You have no active accepted donations. Accept a pending request and it will appear here until you mark it done or cancel it.",
  done: "You have not completed any donations yet. Completed donations will appear here.",
  canceled: "You have not cancelled any accepted donations.",
};

function InfoRow({ Icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-2.5 text-sm">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><Icon size={14} /></span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#46536A]">{label}</p>
        <p className="break-words font-semibold leading-snug text-[#172B45]">{value || "—"}</p>
        {sub && <p className="break-all text-xs text-[#46536A]">{sub}</p>}
      </div>
    </div>
  );
}

export default function MyAcceptedDonationsPage() {
  const { user, loading } = useDashboardUser();
  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({ inprogress: 0, done: 0, canceled: 0 });
  const [tab, setTab] = useState("inprogress");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [doneTarget, setDoneTarget] = useState(null);
  const [revealed, setRevealed] = useState({}); // requestId -> phone (fetched on demand, never from list payload)
  const [revealingId, setRevealingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  async function handleReveal(req) {
    setRevealingId(req._id);
    try {
      const data = await apiFetch(`/api/donation-requests/${req._id}/contact`, { auth: true });
      setRevealed((m) => ({ ...m, [req._id]: data.contactPhone }));
    } catch (e) { toast.error(e.message || "Could not reveal the contact number."); }
    finally { setRevealingId(null); }
  }

  async function handleCopy(req) {
    const number = revealed[req._id];
    if (!number) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(number);
      else {
        const ta = document.createElement("textarea");
        ta.value = number; document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); document.body.removeChild(ta);
      }
      setCopiedId(req._id);
      setTimeout(() => setCopiedId((c) => (c === req._id ? null : c)), 1600);
    } catch { toast.error("Could not copy the number. Please copy it manually."); }
  }

  const load = useCallback(async () => {
    if (!user || user.status === "blocked") return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ status: tab, page: String(page), limit: String(pageSize) });
      const data = await apiFetch(`/api/donation-requests/accepted?${q}`, { auth: true });
      setRequests(data.requests || []);
      setCounts(data.counts || { inprogress: 0, done: 0, canceled: 0 });
      setTotal(data.total ?? (data.requests || []).length);
      setPages(data.pages || 1);
    } catch (e) { if (e?.name !== "AbortError") toast.error(e.message || "Failed to load accepted donations."); }
    finally { setFetching(false); }
  }, [user, tab, page, pageSize]);

  useEffect(() => { load(); }, [load]);

  function reloadAfterMutation() {
    if (requests.length <= 1 && page > 1) setPage(page - 1);
    else load();
  }

  async function handleDone(req) {
    setBusyId(req._id);
    try {
      const data = await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status: "done" } });
      toast.success("Donation marked as completed. Thank you!");
      setDoneTarget(null);
      setRequests((prev) => prev.filter((r) => r._id !== req._id));
      setCounts((c) => ({ ...c, inprogress: Math.max(0, c.inprogress - 1), done: c.done + 1 }));
      reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Failed to mark donation as done."); }
    finally { setBusyId(null); }
  }

  async function handleCancel(req) {
    if (!confirm(`Cancel your accepted donation for ${req.recipientName}? This cannot be undone. The request will become available for other donors if the requester reopens it.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status: "canceled" } });
      toast.success("Donation cancelled.");
      setRequests((prev) => prev.filter((r) => r._id !== req._id));
      setCounts((c) => ({ ...c, inprogress: Math.max(0, c.inprogress - 1), canceled: c.canceled + 1 }));
      reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Failed to cancel donation."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <DashboardShell title="My Accepted Donations" subtitle="Donation requests you have accepted as a donor." user={user}>
      <div className="surface mb-5 rounded-3xl px-5 py-4" role="tablist" aria-label="Accepted donation status">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => { setTab(t.key); setPage(1); }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${tab === t.key ? "bg-[#8D263D] text-white shadow-sm" : "border border-[#DCE3EA] bg-white text-[#26364A] hover:bg-[#F1E8EB] hover:text-[#8D263D]"}`}
            >
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${tab === t.key ? "bg-white/25 text-white" : "bg-[#F1E8EB] text-[#8D263D]"}`}>{counts[t.key] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {fetching ? (
        <div className="surface flex items-center justify-center gap-2 rounded-3xl py-16 text-[#46536A]"><Loader2 className="animate-spin" size={20} /> Loading your accepted donations…</div>
      ) : requests.length === 0 ? (
        <div className="surface rounded-3xl px-6 py-14 text-center sm:py-16">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><HeartPulse size={28} /></span>
          <h2 className="mt-5 text-xl font-extrabold text-[#172B45]">No {TABS.find((t) => t.key === tab)?.label.toLowerCase()} donations</h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] leading-relaxed text-[#354052]">{EMPTY_TEXT[tab]}</p>
          {tab === "inprogress" && (
            <Link href="/donation-requests" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#172B45]">Browse Pending Requests</Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {requests.map((r) => (
            <article key={r._id} className="surface flex flex-col rounded-3xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="min-w-0 break-words text-lg font-extrabold text-[#172B45]">{r.recipientName}</h2>
                <div className="flex shrink-0 items-center gap-2">
                  <BloodBadge group={r.bloodGroup} />
                  <StatusBadge status={r.status} />
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <InfoRow Icon={Hospital} label="Hospital" value={r.hospitalName} />
                <InfoRow Icon={MapPin} label="Location" value={`${r.recipientUpazila || "—"}, ${r.recipientDistrict || "—"}`} sub={r.address} />
                <InfoRow Icon={Calendar} label="Donation date & time" value={`${r.donationDate || "—"} · ${r.donationTime || ""}`} />
                <InfoRow Icon={User} label="Requester" value={r.requesterName} sub={r.requesterEmail ? "Contact via request details" : undefined} />
              </div>
              {r.status === "inprogress" && <Countdown date={r.donationDate} time={r.donationTime} />}
              {r.status === "inprogress" && (
                <div className="mt-4 rounded-2xl border border-[#DCE3EA] bg-[#F7F8FA] p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#46536A]"><Phone size={13} className="text-[#8D263D]" /> Contact Person{r.requesterName ? ` — ${r.requesterName}` : ""}</p>
                  {!r.hasContactPhone ? (
                    <p className="mt-1.5 text-sm text-[#46536A]">No contact number was provided for this request.</p>
                  ) : revealed[r._id] ? (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <a href={`tel:${revealed[r._id]}`} className="text-lg font-extrabold tracking-wide text-[#172B45] hover:text-[#8D263D]">{revealed[r._id]}</a>
                      <a href={`tel:${revealed[r._id]}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#39836A] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#2f6b56]"><Phone size={13} /> Call</a>
                      <button type="button" onClick={() => handleCopy(r)} className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EA] bg-white px-3.5 py-1.5 text-xs font-bold text-[#172B45] transition hover:border-[#8D263D] hover:text-[#8D263D]">
                        {copiedId === r._id ? <Check size={13} /> : <Copy size={13} />} {copiedId === r._id ? "Copied" : "Copy Number"}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold tracking-wider text-[#46536A]">••• •••• •••</span>
                      <button type="button" onClick={() => handleReveal(r)} disabled={revealingId === r._id} className="inline-flex items-center gap-1.5 rounded-full bg-[#172B45] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#8D263D] disabled:opacity-60">
                        <Eye size={13} /> {revealingId === r._id ? "Revealing…" : "Reveal Number"}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {r.status === "done" && r.completedAt && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#39836A]"><Check size={13} /> Completed on {formatDate(r.completedAt)}</p>
              )}
              {r.status === "canceled" && (
                <p className="mt-3 text-xs font-semibold text-[#8D263D]">You cancelled this donation.</p>
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <Link href={`/donation-requests/${r._id}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EA] bg-white px-4 py-2.5 text-sm font-bold text-[#172B45] transition hover:border-[#8D263D] hover:text-[#8D263D]"><Eye size={15} /> View Details</Link>
                {r.status === "inprogress" && (
                  <>
                    <button onClick={() => setDoneTarget(r)} disabled={busyId === r._id} className="inline-flex items-center gap-1.5 rounded-full bg-[#39836A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2f6b56] disabled:opacity-60"><Check size={16} /> Mark as Done</button>
                    <button onClick={() => handleCancel(r)} disabled={busyId === r._id} className="inline-flex items-center gap-1.5 rounded-full bg-[#8D263D] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#6d1c2f] disabled:opacity-60"><X size={15} /> Cancel</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        page={page} totalPages={pages} totalItems={total} pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        noun="donations" disabled={fetching}
      />

      {doneTarget && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="mark-done-title">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
            <h2 id="mark-done-title" className="text-xl font-extrabold text-[#172B45]">Has the blood donation been completed?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#354052]">
              Please confirm only if you have actually donated blood for <strong>{doneTarget.recipientName}</strong> ({doneTarget.bloodGroup}) at {doneTarget.hospitalName}. This will mark the request as <strong>Done</strong> and thank-you will be recorded.
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDoneTarget(null)} disabled={busyId === doneTarget._id} className="flex-1 rounded-full border border-[#DCE3EA] py-3 font-bold text-[#172B45] hover:bg-[#F7F8FA] disabled:opacity-50">Not yet</button>
              <button onClick={() => handleDone(doneTarget)} disabled={busyId === doneTarget._id} className="flex-1 rounded-full bg-[#39836A] py-3 font-bold text-white hover:bg-[#2f6b56] disabled:opacity-50">{busyId === doneTarget._id ? "Saving…" : "Yes, Mark as Done"}</button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
