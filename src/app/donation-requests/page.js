"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { BloodBadge } from "@/components/RequestTable";
import { BLOOD_GROUPS, inputCls } from "@/lib/constants";
import { ArrowRight, Calendar, MapPin, Loader2, Search, AlertCircle, Droplets } from "lucide-react";

function RequestsList() {
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const q = new URLSearchParams({ page: String(page), limit: "9" });
      if (bloodGroup) q.set("bloodGroup", bloodGroup);
      const data = await apiFetch(`/api/public/requests?${q}`);
      setRequests(data.requests || []); setPages(data.pages || 1); setTotal(data.total ?? (data.requests || []).length);
    } catch (e) { setError(e.message || "Failed to load donation requests."); }
    finally { setLoading(false); }
  }, [page, bloodGroup]);

  useEffect(() => { load(); }, [load]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Pending requests</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#172B45] sm:text-4xl">Donation Requests</h1>
      <p className="mt-2 max-w-2xl text-[#354052]">Browse pending blood donation requests from across Bangladesh. Login is required to view full details and accept a donation.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select value={bloodGroup} onChange={(e) => { setBloodGroup(e.target.value); setPage(1); }} className={`${inputCls} sm:w-52`} aria-label="Filter by blood group">
          <option value="">All blood groups</option>
          {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#46536A]" aria-live="polite"><Search size={14} /> {total} pending request{total === 1 ? "" : "s"}</span>
      </div>
      {loading ? (
        <div className="surface mt-8 flex items-center justify-center gap-2 rounded-3xl py-16 text-[#46536A]"><Loader2 className="animate-spin" size={20} /> Loading pending requests…</div>
      ) : error ? (
        <div className="surface mt-8 rounded-3xl border-red-200 px-6 py-12 text-center" role="alert">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700"><AlertCircle size={22} /></span>
          <p className="mt-3 font-bold text-red-700">{error}</p>
        </div>
      ) : requests.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((r) => (
            <article key={r._id} className="surface rounded-3xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold text-[#172B45]">{r.recipientName}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#46536A]"><MapPin size={14} className="shrink-0" /> {r.recipientUpazila}, {r.recipientDistrict}</p>
                </div>
                <BloodBadge group={r.bloodGroup} />
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#354052]"><Calendar size={14} /> {r.donationDate} · {r.donationTime}</p>
              <p className="mt-1 truncate text-sm text-[#46536A]">{r.hospitalName}</p>
              <Link href={`/donation-requests/${r._id}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#172B45] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8D263D] transition">View Details <ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="surface mt-8 rounded-3xl px-6 py-14 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><Droplets size={24} /></span>
          <p className="mt-4 font-extrabold text-[#172B45]">No pending donation requests found</p>
          <p className="mt-1 text-sm text-[#46536A]">There are no pending requests matching this blood group. Please check again later.</p>
        </div>
      )}
      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="surface rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40">Previous</button>
          <span className="text-sm font-bold text-[#172B45]">Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="surface rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40">Next</button>
        </div>
      )}
    </main>
  );
}

export default function DonationRequestsPage() {
  return <Suspense fallback={<div className="py-24 text-center text-[#46536A]">Loading…</div>}><RequestsList /></Suspense>;
}
