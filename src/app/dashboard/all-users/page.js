"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { inputCls } from "@/lib/constants";
import { Loader2, MoreVertical, Ban, CheckCircle2, ShieldCheck, UserCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export default function AllUsersPage() {
  const { user, loading } = useDashboardUser();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [fetching, setFetching] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ page: String(page), limit: "10" });
      if (roleFilter) q.set("role", roleFilter);
      const data = await apiFetch(`/api/admin/users?${q}`, { auth: true });
      setUsers(data.users || []); setPages(data.pages || 1);
    } catch (e) { toast.error(e.message || "Failed to load users."); }
    finally { setFetching(false); }
  }, [user, page, roleFilter]);

  useEffect(() => { load(); }, [load]);

  async function act(target, path, body, successMsg) {
    if (target._id === user._id) return toast.error("You cannot perform this action on your own account.");
    setBusyId(target._id); setOpenMenu(null);
    try {
      await apiFetch(`/api/admin/users/${target._id}/${path}`, { auth: true, method: "POST", body });
      toast.success(successMsg); load();
    } catch (e) { toast.error(e.message || "Action failed."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;
  if (user.role !== "admin") return <DashboardShell title="All Users" user={user}><div className="surface rounded-3xl px-6 py-12 text-center font-semibold text-red-700">Access denied. Admin role required.</div></DashboardShell>;

  return (
    <DashboardShell title="All Users" user={user}>
      <div className="mb-5">
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className={`${inputCls} sm:w-56`} aria-label="Filter by role">
          <option value="">All roles</option><option value="donor">Donor</option><option value="volunteer">Volunteer</option><option value="admin">Admin</option>
        </select>
      </div>
      {fetching ? <div className="py-14 text-center text-[#46536A]">Loading users…</div> : users.length ? (
        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full min-w-160 border-separate border-spacing-0 text-left text-sm">
            <thead><tr className="bg-[#172B45] text-white">
              <th className="px-4 py-3.5 font-bold">User</th><th className="px-4 py-3.5 font-bold">Blood Group</th><th className="px-4 py-3.5 font-bold">Location</th><th className="px-4 py-3.5 font-bold">Role</th><th className="px-4 py-3.5 font-bold">Status</th><th className="px-4 py-3.5 font-bold">Actions</th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-[#DCE3EA] hover:bg-[#F1E8EB] hover:text-[#8D263D]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.image ? <Image src={u.image} alt="" width={38} height={38} unoptimized className="h-9.5 w-9.5 rounded-full object-cover" /> : <span className="flex h-9.5 w-9.5 items-center justify-center rounded-full bg-[#172B45] text-xs font-extrabold text-white">{(u.name || "U").charAt(0).toUpperCase()}</span>}
                      <div className="min-w-0"><p className="truncate font-bold text-[#172B45]">{u.name}</p><p className="truncate text-xs text-[#46536A]">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{u.bloodGroup ? <span className="rounded-full bg-[#8D263D] px-2.5 py-1 text-xs font-extrabold text-white">{u.bloodGroup}</span> : "—"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{u.upazila || "—"}{u.district ? `, ${u.district}` : ""}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold capitalize text-[#172B45]">{u.role}</span></td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${u.status === "blocked" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`}>{u.status}</span></td>
                  <td className="relative px-4 py-3">
                    <button disabled={busyId === u._id} onClick={() => setOpenMenu(openMenu === u._id ? null : u._id)} className="rounded-lg border border-[#DCE3EA] p-2 hover:bg-[#F1E8EB] hover:text-[#8D263D] disabled:opacity-50" aria-label={`Actions for ${u.name}`} aria-expanded={openMenu === u._id}><MoreVertical size={16} /></button>
                    {openMenu === u._id && (
                      <div className="surface absolute right-4 z-30 mt-1 w-56 rounded-2xl p-1.5 shadow-xl">
                        {u.status !== "blocked" ? (
                          <button onClick={() => act(u, "block", {}, "User blocked successfully.")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-red-50"><Ban size={15} /> Block User</button>
                        ) : (
                          <button onClick={() => act(u, "unblock", {}, "User unblocked successfully.")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-emerald-700 hover:bg-emerald-50"><CheckCircle2 size={15} /> Unblock User</button>
                        )}
                        {u.role === "donor" && <button onClick={() => act(u, "promote", { role: "volunteer" }, "User promoted to volunteer.")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]"><UserCheck size={15} /> Promote to Volunteer</button>}
                        {u.role !== "admin" && <button onClick={() => act(u, "promote", { role: "admin" }, "User promoted to admin.")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]"><ShieldCheck size={15} /> Promote to Admin</button>}
                        {u.role === "admin" && <p className="px-3 py-2.5 text-xs text-[#46536A]">Admin — no promotion available</p>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="surface rounded-3xl px-6 py-12 text-center text-[#46536A]">No users found.</div>}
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
