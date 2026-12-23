"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2, Check, X, ClipboardList, RotateCcw } from "lucide-react";
import { STATUS_LABEL } from "@/lib/constants";

export const statusCls = {
  pending: "bg-amber-100 text-amber-800",
  inprogress: "bg-blue-100 text-blue-800",
  done: "bg-emerald-100 text-emerald-800",
  canceled: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusCls[status] || "bg-slate-100 text-slate-700"}`}>{STATUS_LABEL[status] || status}</span>;
}

export function BloodBadge({ group }) {
  return <span className="inline-flex min-h-7 min-w-11 shrink-0 items-center justify-center rounded-full bg-[#8D263D] px-3 py-[5px] text-sm font-bold leading-none text-white">{group}</span>;
}

// Shared requests table. `mode`: mine | admin | volunteer | public
// `compact` (dashboard donor/admin only): tighter rows so more requests fit
// above the fold; default rendering is unchanged for all other usages.
export default function RequestTable({ requests, mode, currentEmail, onDelete, onStatus, onReopen, busyId, compact = false }) {
  const thCls = "px-3 py-2.5 font-bold leading-tight";
  const tdCls = "px-3 py-2.5";
  // Admin tables (All Donation Requests + admin dashboard latest) get a
  // Requester column so the admin can tell their own requests apart;
  // donor/volunteer/public tables are unchanged.
  const showRequester = mode === "admin";
  const colWidths = showRequester
    ? ["13%", "12%", "11%", "7%", "10%", "10%", "12%", "12%", "13%"]
    : ["15%", "14%", "12%", "8%", "11%", "11%", "14%", "15%"];
  const headers = showRequester
    ? ["Recipient", "Hospital", "Location", "Blood Group", "Date & Time", "Status", "Requester", "Donor", "Actions"]
    : ["Recipient", "Hospital", "Location", "Blood Group", "Date & Time", "Status", "Donor", "Actions"];
  const btnCls = compact ? "inline-flex items-center justify-center rounded-lg bg-[#172B45] p-1.5 text-white hover:bg-[#8D263D] max-lg:min-h-11 max-lg:min-w-11" : "inline-flex items-center justify-center rounded-lg bg-[#172B45] p-2 text-white hover:bg-[#8D263D] max-lg:min-h-11 max-lg:min-w-11";
  if (!requests.length) return (
    <div className="surface rounded-3xl px-6 py-12 text-center sm:py-14">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><ClipboardList size={25} /></span>
      <p className="mt-4 text-base font-extrabold text-[#172B45]">No donation requests found</p>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#46536A]">There are no requests matching the current view. Try a different status filter.</p>
    </div>
  );
  return (
    <>
    {/* Admin mode only: table on >=768px (unchanged desktop/tablet design);
        mobile cards below replace it under 768px. Other modes keep the
        table at every width, exactly as before. */}
    <div className={`surface overflow-x-auto ${compact ? "rounded-2xl" : "rounded-3xl"} ${showRequester ? "hidden md:block" : ""}`}>
      <table className="w-full min-w-[640px] table-fixed border-separate border-spacing-0 text-left text-sm">
        <colgroup>
          {colWidths.map((w, i) => <col key={i} style={{ width: w }} />)}
        </colgroup>
        <thead>
          <tr className="bg-[#172B45] text-white">
            {headers.map((h) => (
              <th key={h} className={thCls}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const isOwner = r.requesterEmail === currentEmail;
            const canEdit = mode === "admin" || (mode === "mine" && isOwner);
            const canDelete = canEdit;
            const canStatus = mode === "admin" || mode === "volunteer" || (mode === "mine" && isOwner);
            // Reopen (canceled -> pending): owner or admin only. Volunteers and
            // donors never see it; the backend enforces the same rule.
            const canReopen = (mode === "admin" || (mode === "mine" && isOwner)) && r.status === "canceled";
            // Donor display rules: pending -> Not Assigned; inprogress/done ->
            // assigned donor; canceled -> previous donor from cancellation
            // history (falling back to retained donor fields on legacy docs).
            const lastCancel = (r.cancellationHistory || []).at(-1);
            const donorInfo = r.status === "canceled"
              ? (lastCancel?.donorName || lastCancel?.donorEmail ? lastCancel : (r.donorName || r.donorEmail ? r : null))
              : (r.status === "inprogress" || r.status === "done") ? r : null;
            return (
              <tr key={r._id} className="border-t border-[#DCE3EA] align-middle hover:bg-[#F7F8FA]">
                <td className={`${tdCls} overflow-hidden`}>
                  <p className="truncate font-bold text-[#172B45]" title={r.recipientName}>{r.recipientName}</p>
                </td>
                <td className={`${tdCls} overflow-hidden`}>
                  <p className="truncate font-medium text-[#354052]" title={r.hospitalName}>{r.hospitalName}</p>
                </td>
                <td className={`${tdCls} overflow-hidden`}>
                  <p className="truncate" title={`${r.recipientUpazila}, ${r.recipientDistrict}`}>{r.recipientUpazila}, {r.recipientDistrict}</p>
                </td>
                <td className={tdCls}><BloodBadge group={r.bloodGroup} /></td>
                <td className={`${tdCls} whitespace-nowrap`}>{r.donationDate}<br /><span className="text-xs text-[#46536A]">{r.donationTime}</span></td>
                <td className={tdCls}><StatusBadge status={r.status} /></td>
                {showRequester && (
                  <td className={`${tdCls} overflow-hidden`}>
                    {isOwner ? (
                      <span className="inline-flex max-w-full items-center whitespace-nowrap rounded-full bg-[#F1E8EB] px-2 py-0.5 text-[11px] font-bold leading-tight text-[#8D263D] ring-1 ring-[#8D263D]/15" title="Created by you">You</span>
                    ) : (
                      <p className="truncate font-medium text-[#354052]" title={r.requesterName || r.requesterEmail}>{r.requesterName || r.requesterEmail || "—"}</p>
                    )}
                  </td>
                )}
                <td className={`${tdCls} overflow-hidden`}>
                  {donorInfo ? (
                    <span className="block" title={`${donorInfo.donorName || ""} ${donorInfo.donorEmail || ""}`.trim()}>
                      {donorInfo.donorName ? <span className="block truncate font-semibold text-[#172B45]">{donorInfo.donorName}</span> : null}
                      {donorInfo.donorEmail ? <span className="block truncate text-xs text-[#46536A]">{donorInfo.donorEmail}</span> : null}
                    </span>
                  ) : (
                    <span className="font-medium text-[#596579]">Not Assigned</span>
                  )}
                </td>
                <td className={compact ? `${tdCls} whitespace-nowrap` : tdCls}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link href={`/donation-requests/${r._id}`} aria-label="View" className={btnCls} title="View details"><Eye size={compact ? 14 : 15} /></Link>
                    {canEdit && <Link href={`/dashboard/edit-donation-request/${r._id}`} aria-label="Edit" className={`inline-flex items-center justify-center rounded-lg text-[#172B45] hover:bg-slate-300 max-lg:min-h-11 max-lg:min-w-11 ${compact ? "bg-slate-200 p-1.5" : "bg-slate-200 p-2"}`} title="Edit"><Pencil size={compact ? 14 : 15} /></Link>}
                    {canDelete && <button onClick={() => onDelete?.(r)} disabled={busyId === r._id} aria-label="Delete" className={`inline-flex items-center justify-center rounded-lg bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-50 max-lg:min-h-11 max-lg:min-w-11 ${compact ? "p-1.5" : "p-2"}`} title="Delete"><Trash2 size={compact ? 14 : 15} /></button>}
                    {canReopen && (
                      <button onClick={() => onReopen?.(r)} disabled={busyId === r._id} aria-label="Reopen Request" title="Reopen Request" className={`inline-flex max-lg:min-h-11 items-center gap-1 rounded-lg bg-[#172B45] font-bold text-white hover:bg-[#39836A] disabled:opacity-50 ${compact ? "px-2 py-1.5 text-[11px]" : "px-2.5 py-2 text-xs"}`}><RotateCcw size={compact ? 13 : 14} /> Reopen</button>
                    )}
                    {canStatus && r.status === "inprogress" && (
                      <>
                        <button onClick={() => onStatus?.(r, "done")} disabled={busyId === r._id} aria-label="Mark done" className={`inline-flex items-center justify-center rounded-lg bg-[#39836A] text-white disabled:opacity-50 max-lg:min-h-11 max-lg:min-w-11 ${compact ? "p-1.5" : "p-2"}`} title="Mark done"><Check size={compact ? 14 : 15} /></button>
                        <button onClick={() => onStatus?.(r, "canceled")} disabled={busyId === r._id} aria-label="Cancel" className={`inline-flex items-center justify-center rounded-lg bg-[#8D263D] text-white disabled:opacity-50 max-lg:min-h-11 max-lg:min-w-11 ${compact ? "p-1.5" : "p-2"}`} title="Cancel"><X size={compact ? 14 : 15} /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {showRequester && (
      <div className="space-y-3 md:hidden">
        {requests.map((r) => {
          const isOwner = r.requesterEmail === currentEmail;
          const canEdit = true; // admin mode: edit/delete always available
          const canStatus = true;
          const canReopen = r.status === "canceled";
          const lastCancel = (r.cancellationHistory || []).at(-1);
          const donorInfo = r.status === "canceled"
            ? (lastCancel?.donorName || lastCancel?.donorEmail ? lastCancel : (r.donorName || r.donorEmail ? r : null))
            : (r.status === "inprogress" || r.status === "done") ? r : null;
          const row = (label, value) => (
            <div className="flex gap-3 text-sm">
              <span className="w-24 shrink-0 pt-0.5 text-xs font-bold uppercase tracking-wide text-[#596579]">{label}</span>
              <span className="min-w-0 flex-1 break-words font-medium text-[#354052]">{value}</span>
            </div>
          );
          return (
            <article key={r._id} className="surface rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 break-words text-base font-bold text-[#172B45]">{r.recipientName}</h3>
                <div className="flex shrink-0 items-center gap-1.5">
                  <BloodBadge group={r.bloodGroup} />
                  <StatusBadge status={r.status} />
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {row("Hospital", r.hospitalName || "—")}
                {row("Location", `${r.recipientUpazila || "—"}, ${r.recipientDistrict || "—"}`)}
                {row("Date & Time", `${r.donationDate || "—"}${r.donationTime ? ` · ${r.donationTime}` : ""}`)}
                <div className="flex gap-3 text-sm">
                  <span className="w-24 shrink-0 pt-0.5 text-xs font-bold uppercase tracking-wide text-[#596579]">Requester</span>
                  <span className="min-w-0 flex-1 break-words font-medium text-[#354052]">
                    {isOwner ? (
                      <span className="inline-flex max-w-full items-center whitespace-nowrap rounded-full bg-[#F1E8EB] px-2 py-0.5 text-[11px] font-bold leading-tight text-[#8D263D] ring-1 ring-[#8D263D]/15" title="Created by you">You</span>
                    ) : (r.requesterName || r.requesterEmail || "—")}
                  </span>
                </div>
                {donorInfo && row("Donor", [donorInfo.donorName, donorInfo.donorEmail].filter(Boolean).join(" · "))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DCE3EA] pt-3">
                <Link href={`/donation-requests/${r._id}`} aria-label="View" className={btnCls} title="View details"><Eye size={15} /></Link>
                {canEdit && <Link href={`/dashboard/edit-donation-request/${r._id}`} aria-label="Edit" className="inline-flex items-center justify-center rounded-lg bg-slate-200 p-2 text-[#172B45] hover:bg-slate-300 max-lg:min-h-11 max-lg:min-w-11" title="Edit"><Pencil size={15} /></Link>}
                {canEdit && <button onClick={() => onDelete?.(r)} disabled={busyId === r._id} aria-label="Delete" className="inline-flex items-center justify-center rounded-lg bg-red-100 p-2 text-red-700 hover:bg-red-200 disabled:opacity-50 max-lg:min-h-11 max-lg:min-w-11" title="Delete"><Trash2 size={15} /></button>}
                {canReopen && (
                  <button onClick={() => onReopen?.(r)} disabled={busyId === r._id} aria-label="Reopen Request" title="Reopen Request" className="inline-flex max-lg:min-h-11 items-center gap-1 rounded-lg bg-[#172B45] px-2.5 py-2 text-xs font-bold text-white hover:bg-[#39836A] disabled:opacity-50"><RotateCcw size={14} /> Reopen</button>
                )}
                {canStatus && r.status === "inprogress" && (
                  <>
                    <button onClick={() => onStatus?.(r, "done")} disabled={busyId === r._id} aria-label="Mark done" className="inline-flex items-center justify-center rounded-lg bg-[#39836A] p-2 text-white disabled:opacity-50 max-lg:min-h-11 max-lg:min-w-11" title="Mark done"><Check size={15} /></button>
                    <button onClick={() => onStatus?.(r, "canceled")} disabled={busyId === r._id} aria-label="Cancel" className="inline-flex items-center justify-center rounded-lg bg-[#8D263D] p-2 text-white disabled:opacity-50 max-lg:min-h-11 max-lg:min-w-11" title="Cancel"><X size={15} /></button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    )}
    </>
  );
}
