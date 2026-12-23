"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { inputCls } from "@/lib/constants";
import { Loader2, MoreVertical, Ban, CheckCircle2, ShieldCheck, UserCheck } from "lucide-react";
import Pagination, { DEFAULT_PAGE_SIZE } from "@/components/Pagination";
import { toast } from "sonner";

export default function AllUsersPage() {
  const { user, loading } = useDashboardUser();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [openMenu, setOpenMenu] = useState(null);
  const [menuPos, setMenuPos] = useState(null); // { top, left } in viewport coords
  const menuBtnRef = useRef(null);
  const menuRef = useRef(null);
  const MENU_W = 240;

  // Position the portal menu beside its button: below by default, flipped
  // above when there isn't room underneath, always clamped to the viewport.
  const placeMenu = useCallback(() => {
    const btn = menuBtnRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const menuH = menuRef.current?.offsetHeight || 180;
    const left = Math.max(8, Math.min(r.right - MENU_W, window.innerWidth - MENU_W - 8));
    const below = r.bottom + 4;
    const top = below + menuH <= window.innerHeight - 8 ? below : Math.max(8, r.top - menuH - 4);
    setMenuPos((prev) => (prev && prev.top === top && prev.left === left ? prev : { top, left }));
  }, []);

  const openMenuFor = (u, e) => {
    if (openMenu === u._id) { setOpenMenu(null); setMenuPos(null); return; }
    menuBtnRef.current = e.currentTarget;
    setOpenMenu(u._id);
    // Initial estimate; refined by placeMenu() once the menu has rendered.
    const r = e.currentTarget.getBoundingClientRect();
    setMenuPos({
      left: Math.max(8, Math.min(r.right - MENU_W, window.innerWidth - MENU_W - 8)),
      top: r.bottom + 4,
    });
  };

  // Measure-and-flip after render, keep anchored on scroll/resize, and
  // close on outside pointer down or Escape.
  useEffect(() => {
    if (!openMenu) return undefined;
    placeMenu();
    const raf = requestAnimationFrame(placeMenu);
    const onPointerDown = (e) => {
      if (menuRef.current?.contains(e.target) || menuBtnRef.current?.contains(e.target)) return;
      setOpenMenu(null); setMenuPos(null);
    };
    const onKey = (e) => { if (e.key === "Escape") { setOpenMenu(null); setMenuPos(null); } };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [openMenu, placeMenu]);
  const [busyId, setBusyId] = useState(null);
  const [fetching, setFetching] = useState(true);

  const load = useCallback(async () => {
    if (!user || user.role !== "admin" || user.status === "blocked") return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(pageSize) });
      if (roleFilter) q.set("role", roleFilter);
      if (statusFilter) q.set("status", statusFilter);
      const data = await apiFetch(`/api/admin/users?${q}`, { auth: true });
      setUsers(data.users || []); setPages(data.pages || 1); setTotal(data.total ?? (data.users || []).length);
    } catch (e) { if (e?.name !== "AbortError") toast.error(e.message || "Failed to load users."); }
    finally { setFetching(false); }
  }, [user, page, pageSize, roleFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  function reloadAfterMutation() {
    if (users.length <= 1 && page > 1) setPage(page - 1);
    else load();
  }

  async function act(target, path, body, message, confirmed) {
    if (!confirm(confirmed)) return;
    setBusyId(target._id); setOpenMenu(null);
    try {
      await apiFetch(`/api/admin/users/${target._id}/${path}`, { auth: true, method: "POST", body });
      toast.success(message); reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Action failed."); }
    finally { setBusyId(null); }
  }

  const blockUser = (u) => act(u, "block", {}, "User blocked successfully.", `Block ${u.name || u.email}? They will be signed out immediately and cannot use private features until unblocked.`);
  const unblockUser = (u) => act(u, "unblock", {}, "User unblocked successfully.", `Unblock ${u.name || u.email}? They will be able to sign in and use the platform again.`);
  const promote = (u, role, label) => act(u, "promote", { role }, `User promoted to ${label}.`, `Promote ${u.name || u.email} from ${u.role} to ${label}? This changes their access immediately.`);

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;
  if (user.role !== "admin") return <DashboardShell title="All Users" user={user}><div className="surface rounded-3xl px-6 py-12 text-center font-semibold text-red-700">Access denied. Admin role required.</div></DashboardShell>;

  return (
    <DashboardShell title="All Users" subtitle="View registered accounts, filter by role or status, block/unblock and promote users." user={user}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`${inputCls} sm:w-48`} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className={`${inputCls} sm:w-48`} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="donor">Donor</option>
          <option value="volunteer">Volunteer</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      {fetching ? <div className="py-14 text-center text-[#46536A]">Loading users…</div> : users.length ? (
        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full min-w-190 border-separate border-spacing-0 text-left text-sm">
            <thead><tr className="bg-[#172B45] text-white">
              <th className="px-4 py-3.5 font-bold">User</th><th className="px-4 py-3.5 font-bold">Blood Group</th><th className="px-4 py-3.5 font-bold">Location</th><th className="px-4 py-3.5 font-bold">Role</th><th className="px-4 py-3.5 font-bold">Status</th><th className="px-4 py-3.5 font-bold">Actions</th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-[#DCE3EA] hover:bg-[#F1E8EB]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.image ? <Image src={u.image} alt="" width={38} height={38} unoptimized className="h-9.5 w-9.5 rounded-full object-cover" /> : <span className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full bg-[#172B45] text-xs font-extrabold text-white">{(u.name || "U").charAt(0).toUpperCase()}</span>}
                      <div className="min-w-0"><p className="truncate font-bold text-[#172B45]">{u.name}</p><p className="truncate text-xs text-[#46536A]">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{u.bloodGroup ? <span className="rounded-full bg-[#8D263D] px-2.5 py-1 text-xs font-extrabold text-white">{u.bloodGroup}</span> : "—"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{u.upazila || "—"}{u.district ? `, ${u.district}` : ""}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold capitalize text-[#172B45]">{u.role}</span></td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${u.status === "blocked" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`}>{u.status === "blocked" ? "Blocked" : "Active"}</span></td>
                  <td className="px-4 py-3">
                    <button disabled={busyId === u._id} onClick={(e) => openMenuFor(u, e)} className="rounded-lg border border-[#DCE3EA] p-2 hover:bg-[#F1E8EB] hover:text-[#8D263D] disabled:opacity-50" aria-label={`Actions for ${u.name}`} aria-expanded={openMenu === u._id}><MoreVertical size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="surface rounded-3xl px-6 py-12 text-center text-[#46536A]">No users match the current filters.</div>}
      <Pagination
        page={page} totalPages={pages} totalItems={total} pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        noun="users" disabled={fetching}
      />
      {/* Portal menu: fixed positioning at body level so ancestor
          overflow (table wrapper / page scroll areas) can never clip it. */}
      {openMenu && menuPos && (() => {
        const u = users.find((x) => x._id === openMenu);
        if (!u) return null;
        return createPortal(
          <div ref={menuRef} style={{ top: menuPos.top, left: menuPos.left }} className="surface fixed z-[80] w-60 rounded-2xl p-1.5 shadow-xl" role="menu">
            {u._id === user._id ? (
              <p className="px-3 py-2.5 text-xs font-semibold text-[#46536A]">This is your own account.</p>
            ) : (
              <>
                {u.status !== "blocked" ? (
                  <button onClick={() => blockUser(u)} role="menuitem" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-red-50"><Ban size={15} /> Block User</button>
                ) : (
                  <button onClick={() => unblockUser(u)} role="menuitem" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-emerald-700 hover:bg-emerald-50"><CheckCircle2 size={15} /> Unblock User</button>
                )}
                {u.role === "donor" && <button onClick={() => promote(u, "volunteer", "Volunteer")} role="menuitem" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]"><UserCheck size={15} /> Promote to Volunteer</button>}
                {(u.role === "donor" || u.role === "volunteer") && <button onClick={() => promote(u, "admin", "Admin")} role="menuitem" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]"><ShieldCheck size={15} /> Promote to Admin</button>}
                {u.role === "admin" && <p className="px-3 py-2.5 text-xs text-[#46536A]">Admin — no further promotion available.</p>}
              </>
            )}
          </div>,
          document.body
        );
      })()}
    </DashboardShell>
  );
}
