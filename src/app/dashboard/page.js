"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import RequestTable from "@/components/RequestTable";
import { apiFetch } from "@/lib/api";
import { Users, HandCoins, Droplets, Clock, CheckCircle2, XCircle, Loader2, ArrowRight, Pencil, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

function StatCard({ Icon, label, value, color }) {
  return (
    <div className="surface rounded-3xl p-6">
      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white ${color}`}><Icon size={20} /></span>
      <p className="mt-4 text-3xl font-extrabold text-[#172B45]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
    </div>
  );
}

function Bars({ stats }) {
  const rows = [
    { label: "Pending", value: stats?.pending || 0, color: "bg-amber-500" },
    { label: "In Progress", value: stats?.inprogress || 0, color: "bg-blue-600" },
    { label: "Done", value: stats?.done || 0, color: "bg-[#39836A]" },
    { label: "Canceled", value: stats?.canceled || 0, color: "bg-[#8D263D]" },
  ];
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="surface mt-5 rounded-3xl p-6">
      <h2 className="text-lg font-extrabold text-[#172B45]">Requests by status</h2>
      <div className="mt-5 space-y-4">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[110px_1fr_36px] items-center gap-3 text-sm">
            <span className="font-semibold text-slate-600">{r.label}</span>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${r.color} transition-all`} style={{ width: `${(r.value / max) * 100}%` }} /></div>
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
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      if (user.role === "donor") {
        const [s, r] = await Promise.all([apiFetch("/api/dashboard/stats", { auth: true }), apiFetch("/api/donation-requests/mine/recent", { auth: true })]);
        setStats(s.stats); setRecent(r.requests || []);
      } else {
        const [s, r] = await Promise.all([apiFetch("/api/dashboard/stats", { auth: true }), apiFetch("/api/donation-requests?limit=3", { auth: true })]);
        setStats(s.stats); setRecent(r.requests || []);
      }
    } catch (e) { toast.error(e.message || "Failed to load dashboard."); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  async function handleStatus(req, status) {
    setBusyId(req._id);
    try {
      await apiFetch(`/api/donation-requests/${req._id}/status`, { auth: true, method: "PATCH", body: { status } });
      toast.success(`Request marked as ${status}.`);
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

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="mr-2 animate-spin" size={20} /> Loading dashboard…</div>;

  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";

  return (
    <DashboardShell title={isAdmin ? "Admin Dashboard" : isVolunteer ? "Volunteer Dashboard" : "Donor Dashboard"} user={user}>
      <div className="surface rounded-3xl p-6">
        <p className="text-sm font-bold uppercase tracking-widest text-[#8D263D]">{isAdmin ? "Admin overview" : isVolunteer ? "Volunteer overview" : "Welcome back"}</p>
        <h2 className="mt-1 text-2xl font-extrabold text-[#172B45]">Hello, {user.name || "friend"}</h2>
        <p className="mt-1 capitalize text-slate-500">{user.role} account {user.bloodGroup ? `· ${user.bloodGroup}` : ""} {user.district ? `· ${user.district}` : ""}</p>
        {user.status === "blocked" && <p className="mt-3 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700">Your account is blocked. You cannot create donation requests or perform restricted actions. Please contact an administrator.</p>}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isAdmin ? (
          <>
            <StatCard Icon={Users} label="Total Donors" value={stats?.totalDonors ?? "—"} color="bg-[#172B45]" />
            <StatCard Icon={HandCoins} label="Total Funding (USD)" value={`$${Number(stats?.totalFunding || 0).toLocaleString()}`} color="bg-[#39836A]" />
            <StatCard Icon={Droplets} label="Total Donation Requests" value={stats?.totalRequests ?? "—"} color="bg-[#8D263D]" />
            <StatCard Icon={Clock} label="Pending Requests" value={stats?.pending ?? "—"} color="bg-amber-500" />
          </>
        ) : isVolunteer ? (
          <>
            <StatCard Icon={Droplets} label="Total Donation Requests" value={stats?.totalRequests ?? "—"} color="bg-[#8D263D]" />
            <StatCard Icon={Clock} label="Pending Requests" value={stats?.pending ?? "—"} color="bg-amber-500" />
            <StatCard Icon={CheckCircle2} label="In Progress" value={stats?.inprogress ?? "—"} color="bg-blue-600" />
            <StatCard Icon={XCircle} label="Completed / Canceled" value={`${stats?.done ?? 0} / ${stats?.canceled ?? 0}`} color="bg-[#39836A]" />
          </>
        ) : (
          <>
            <StatCard Icon={Droplets} label="My Requests" value={stats?.myRequests ?? "—"} color="bg-[#8D263D]" />
            <StatCard Icon={Clock} label="Pending" value={stats?.pending ?? "—"} color="bg-amber-500" />
            <StatCard Icon={CheckCircle2} label="In Progress" value={stats?.inprogress ?? "—"} color="bg-blue-600" />
            <StatCard Icon={XCircle} label="Done" value={stats?.done ?? "—"} color="bg-[#39836A]" />
          </>
        )}
      </div>

      {(isAdmin || isVolunteer) && <Bars stats={stats} />}

      {!isAdmin && !isVolunteer && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#172B45]">My recent donation requests</h2>
            <Link href="/dashboard/my-donation-requests" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8D263D] hover:underline">View all requests <ArrowRight size={15} /></Link>
          </div>
          {recent.length ? (
            <div className="space-y-3">
              {recent.map((r) => (
                <div key={r._id} className="surface flex flex-wrap items-center gap-3 rounded-2xl p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-[#172B45]">{r.recipientName} <span className="ml-1 rounded-full bg-[#8D263D] px-2 py-0.5 text-xs font-extrabold text-white">{r.bloodGroup}</span></p>
                    <p className="text-xs text-slate-500">{r.recipientUpazila}, {r.recipientDistrict} · {r.donationDate} {r.donationTime} · <span className="capitalize font-semibold">{r.status}</span>{r.donorName ? ` · Donor: ${r.donorName}` : ""}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Link href={`/donation-requests/${r._id}`} className="rounded-lg bg-[#172B45] p-2 text-white" title="View"><Eye size={15} /></Link>
                    <Link href={`/dashboard/edit-donation-request/${r._id}`} className="rounded-lg bg-slate-200 p-2 text-[#172B45]" title="Edit"><Pencil size={15} /></Link>
                    <button onClick={() => handleDelete(r)} disabled={busyId === r._id} className="rounded-lg bg-red-100 p-2 text-red-700 disabled:opacity-50" title="Delete"><Trash2 size={15} /></button>
                    {r.status === "inprogress" && (
                      <>
                        <button onClick={() => handleStatus(r, "done")} disabled={busyId === r._id} className="rounded-lg bg-[#39836A] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Done</button>
                        <button onClick={() => handleStatus(r, "canceled")} disabled={busyId === r._id} className="rounded-lg bg-[#8D263D] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Cancel</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : <div className="surface rounded-3xl px-6 py-10 text-center text-slate-500">No donation requests yet. <Link href="/dashboard/create-donation-request" className="font-bold text-[#8D263D]">Create one</Link>.</div>}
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
