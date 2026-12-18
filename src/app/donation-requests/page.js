"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BloodBadge } from "@/components/RequestTable";
import { BLOOD_GROUPS, inputCls } from "@/lib/constants";
import { ArrowRight, Calendar, MapPin, Loader2, Search } from "lucide-react";
import { toast } from "sonner";

function RequestsList() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bloodGroup, setBloodGroup] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/login?redirect=/donation-requests");
  }, [isPending, session?.user, router]);

  const load = useCallback(async () => {
    if (!session?.user) return;
    setLoading(true);
    try {
      const q = new URLSearchParams({ status: "pending", page: String(page), limit: "9" });
      if (bloodGroup) q.set("bloodGroup", bloodGroup);
      const data = await apiFetch(`/api/donation-requests?${q}`, { auth: true });
      setRequests(data.requests || []); setPages(data.pages || 1);
    } catch (e) { toast.error(e.message || "Failed to load donation requests."); }
    finally { setLoading(false); }
  }, [session?.user, page, bloodGroup]);

  useEffect(() => { load(); }, [load]);

  if (isPending || !session?.user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Pending requests</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#172B45] sm:text-4xl">Donation Requests</h1>
      <p className="mt-2 max-w-2xl text-[#354052]">Browse pending blood donation requests. Login is required to view full details and accept a donation.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select value={bloodGroup} onChange={(e) => { setBloodGroup(e.target.value); setPage(1); }} className={`${inputCls} sm:w-52`} aria-label="Filter by blood group">
          <option value="">All blood groups</option>
          {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <span className="inline-flex items-center gap-1.5 text-sm text-[#46536A]"><Search size={14} /> {requests.length} shown</span>
      </div>
      {loading ? <div className="py-16 text-center text-[#46536A]">Loading requests…</div> : requests.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((r) => (
            <article key={r._id} className="surface rounded-3xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold text-[#172B45]">{r.recipientName}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#46536A]"><MapPin size={14} /> {r.recipientUpazila}, {r.recipientDistrict}</p>
                </div>
                <BloodBadge group={r.bloodGroup} />
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-sm text-[#354052]"><Calendar size={14} /> {r.donationDate} · {r.donationTime}</p>
              <p className="mt-1 truncate text-sm text-[#46536A]">{r.hospitalName}</p>
              <Link href={`/donation-requests/${r._id}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#172B45] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8D263D] transition">View Details <ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>
      ) : <div className="surface mt-8 rounded-3xl px-6 py-14 text-center text-[#46536A]">No pending donation requests found.</div>}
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
