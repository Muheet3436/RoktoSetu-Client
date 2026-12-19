"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import RequestTable from "@/components/RequestTable";
import { apiFetch } from "@/lib/api";
import { STATUS_LABEL } from "@/lib/constants";
import { Users, HandCoins, Droplets, Clock, CheckCircle2, Loader2, ArrowRight, PlusCircle, Search, ClipboardList } from "lucide-react";
import { toast } from "sonner";

function StatCard({ Icon, label, value, sub, color }) {
  return (
    <div className="surface rounded-3xl p-6">
      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white ${color}`}><Icon size={20} /></span>
      <p className="mt-4 text-3xl font-extrabold text-[#172B45]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[#46536A]">{label}</p>
      {sub && <p className="mt-0.5 text-xs font-medium text-[#596579]">{sub}</p>}
    </div>
  );
}

function StatusChart({ stats }) {
  const rows = [
    { key: "pending", value: stats?.pending || 0, color: "bg-amber-500" },
    { key: "inprogress", value: stats?.inprogress || 0, color: "bg-blue-600" },
    { key: "done", value: stats?.done || 0, color: "bg-[#39836A]" },
    { key: "canceled", value: stats?.canceled || 0, color: "bg-[#8D263D]" },
  ];
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="surface mt-5 rounded-3xl p-6">
      <h2 className="text-lg font-extrabold text-[#172B45]">Requests by status</h2>
      <div className="mt-5 space-y-4">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[110px_1fr_42px] items-center gap-3 text-sm">
            <span className="font-semibold capitalize text-[#354052]">{STATUS_LABEL[r.key]}</span>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full transition-all ${r.color}`} style={{ width: `${(r.value / max) * 100}%` }} />
            </div>
            <span className="text-right font-bold text-[#172B45]">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const { user, loading } = useDashboardUser();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [recentFetched, setRecentFetched] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!user || user.status === "blocked") return;
    try {
      if (user.role === "donor") {
        const [s, r] = await Promise.all([
          apiFetch("/api/dashboard/stats", { auth: true }),
          apiFetch("/api/donation-requests/mine/recent", { auth: true }),
        ]);
        setStats(s.stats); setRecent(r.requests || []);
      } else {
        const [s, r] = await Promise.all([
          apiFetch("/api/dashboard/stats", { auth: true }),
          apiFetch("/api/donation-requests?limit=3", { auth: true }),
        ]);
        setStats(s.stats); setRecent(r.requests || []);
      }
      setRecentFetched(true);
    } catch (e) { toast.error(e.message || "Failed to load dashboard."); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  async function handleStatus(req, status) {
    const label = status === "done" ? "Done" : "Canceled";
    if (!confirm(`Mark the donation request for ${req.recipientName} as ${label}? This cannot be undone.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status } });
      toast.success(`Request marked as ${label.toLowerCase()}.`);
      load();
    } catch (e) { toast.error(e.message || "Status update failed."); }
    finally { setBusyId(null); }
  }

  async function handleDelete(req) {
    if (!confirm(`Delete the donation request for ${req.recipientName}? This cannot be undone.`)) return;
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}`, { auth: true, method: "DELETE" });
      toast.success("Donation request deleted.");
      load();
    } catch (e) { toast.error(e.message || "Delete failed."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading dashboard…</div>;

  const isDonor = user.role === "donor";
  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";
  const title = isAdmin ? "Admin Dashboard" : isVolunteer ? "Volunteer Dashboard" : "Donor Dashboard";

  return (
    <DashboardShell title={title} user={user}>
      <div className="surface rounded-3xl p-6">
        <p className="text-sm font-bold uppercase tracking-widest text-[#8D263D]">{isDonor ? "Welcome back" : isAdmin ? "Admin overview" : "Volunteer overview"}</p>
        <h2 className="mt-1 text-2xl font-extrabold text-[#172B45]">Hello, {user.name || "friend"}</h2>
        <p className="mt-1 text-[#46536A]">
          <span className="capitalize">{user.role}</span> account
          {user.bloodGroup ? ` · ${user.bloodGroup}` : ""}
          {user.district ? ` · ${user.district}` : ""}
          {user.district && user.upazila ? `, ${user.upazila}` : ""}
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isDonor ? (
          <>
            <StatCard Icon={ClipboardList} label="Total Requests" value={stats?.myRequests ?? "—"} color="bg-[#8D263D]" />
            <StatCard Icon={Clock} label="Pending" value={stats?.myByStatus?.pending ?? 0} color="bg-amber-500" />
            <StatCard Icon={Droplets} label="In Progress" value={stats?.myByStatus?.inprogress ?? 0} color="bg-blue-600" />
            <StatCard Icon={CheckCircle2} label="Done" value={stats?.myByStatus?.done ?? 0} color="bg-[#39836A]" />
          </>
        ) : (
          <>
            <StatCard Icon={Users} label="Registered Users" value={stats?.totalUsers ?? "—"} sub={`${stats?.totalDonors ?? 0} donors · ${stats?.activeDonors ?? 0} eligible donors`} color="bg-[#172B45]" />
            <StatCard Icon={HandCoins} label="Total Funding (USD)" value={`$${Number(stats?.totalFunding || 0).toLocaleString()}`} sub={`${stats?.fundingCount ?? 0} verified contributions`} color="bg-[#39836A]" />
            <StatCard Icon={Droplets} label="Total Donation Requests" value={stats?.totalRequests ?? "—"} color="bg-[#8D263D]" />
            <StatCard Icon={Clock} label="Pending Requests" value={stats?.pending ?? "—"} sub={`${stats?.inprogress ?? 0} in progress`} color="bg-amber-500" />
          </>
        )}
      </div>

      {isDonor && (
        <section aria-label="Quick actions" className="surface mt-5 rounded-3xl p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#172B45]">Quick Actions</h2>
          <p className="mt-0.5 text-sm text-[#46536A]">The most common donor tasks, one tap away.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Link href="/dashboard/create-donation-request" className="group rounded-2xl border border-[#DCE3EA] bg-white p-4 transition hover:border-[#8D263D] hover:bg-[#F1E8EB]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8D263D] text-white"><PlusCircle size={19} /></span>
              <span className="mt-3 block text-sm font-extrabold text-[#172B45] group-hover:text-[#8D263D]">New Request</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[#46536A]">Post a blood need</span>
            </Link>
            <Link href="/search" className="group rounded-2xl border border-[#DCE3EA] bg-white p-4 transition hover:border-[#8D263D] hover:bg-[#F1E8EB]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B45] text-white"><Search size={19} /></span>
              <span className="mt-3 block text-sm font-extrabold text-[#172B45] group-hover:text-[#8D263D]">Find Donors</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[#46536A]">Search by group &amp; area</span>
            </Link>
            <Link href="/donation-requests" className="group rounded-2xl border border-[#DCE3EA] bg-white p-4 transition hover:border-[#8D263D] hover:bg-[#F1E8EB]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#39836A] text-white"><Droplets size={19} /></span>
              <span className="mt-3 block text-sm font-extrabold text-[#172B45] group-hover:text-[#8D263D]">Pending Requests</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[#46536A]">Donate to someone in need</span>
            </Link>
            <Link href="/dashboard/funding" className="group rounded-2xl border border-[#DCE3EA] bg-white p-4 transition hover:border-[#8D263D] hover:bg-[#F1E8EB]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white"><HandCoins size={19} /></span>
              <span className="mt-3 block text-sm font-extrabold text-[#172B45] group-hover:text-[#8D263D]">Give Fund</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[#46536A]">Support the mission</span>
            </Link>
          </div>
        </section>
      )}

      {(isAdmin || isVolunteer) && <StatusChart stats={stats} />}

      {isDonor && recentFetched && recent.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[#172B45]">My recent donation requests</h2>
            <Link href="/dashboard/my-donation-requests" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8D263D] hover:underline">View My All Requests <ArrowRight size={15} /></Link>
          </div>
          <RequestTable requests={recent} mode="mine" currentEmail={user.email} onDelete={handleDelete} onStatus={handleStatus} busyId={busyId} />
        </div>
      )}

      {(isAdmin || isVolunteer) && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#172B45]">Latest donation requests</h2>
            <Link href="/dashboard/all-blood-donation-request" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8D263D] hover:underline">Manage all requests <ArrowRight size={15} /></Link>
          </div>
          <RequestTable requests={recent} mode={isAdmin ? "admin" : "volunteer"} currentEmail={user.email} onDelete={handleDelete} onStatus={handleStatus} busyId={busyId} />
        </div>
      )}
    </DashboardShell>
  );
}
