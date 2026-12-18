"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2, Check, X, ClipboardList } from "lucide-react";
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
  return <span className="inline-flex min-w-11 items-center justify-center rounded-full bg-[#8D263D] px-2.5 py-1 text-xs font-extrabold text-white">{group}</span>;
}

// Shared requests table. `mode`: mine | admin | volunteer | public
export default function RequestTable({ requests, mode, currentEmail, onDelete, onStatus, busyId }) {
  if (!requests.length) return (
    <div className="surface rounded-3xl px-6 py-12 text-center sm:py-14">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><ClipboardList size={25} /></span>
      <p className="mt-4 text-base font-extrabold text-[#172B45]">No donation requests found</p>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#46536A]">There are no requests matching the current view. Try a different status filter.</p>
    </div>
  );
  return (
    <div className="surface overflow-x-auto rounded-3xl">
      <table className="w-full min-w-200 border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr className="bg-[#172B45] text-white">
            {["Recipient", "Hospital", "Location", "Blood Group", "Date & Time", "Status", "Donor", "Actions"].map((h) => (
              <th key={h} className="px-4 py-3.5 font-bold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const isOwner = r.requesterEmail === currentEmail;
            const canEdit = mode === "admin" || (mode === "mine" && isOwner);
            const canDelete = canEdit;
            const canStatus = mode === "admin" || mode === "volunteer" || (mode === "mine" && isOwner);
            return (
              <tr key={r._id} className="border-t border-[#DCE3EA] align-top hover:bg-[#F7F8FA]">
                <td className="px-4 py-3.5">
                  <p className="font-bold text-[#172B45]">{r.recipientName}</p>
                </td>
                <td className="max-w-44 px-4 py-3.5">
                  <p className="truncate font-medium text-[#354052]" title={r.hospitalName}>{r.hospitalName}</p>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">{r.recipientUpazila}, {r.recipientDistrict}</td>
                <td className="px-4 py-3.5"><BloodBadge group={r.bloodGroup} /></td>
                <td className="px-4 py-3.5 whitespace-nowrap">{r.donationDate}<br /><span className="text-xs text-[#46536A]">{r.donationTime}</span></td>
                <td className="px-4 py-3.5"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {r.status === "inprogress" || r.status === "done" ? (
                    r.donorName ? <span>{r.donorName}<br /><span className="text-xs text-[#46536A]">{r.donorEmail}</span></span> : "—"
                  ) : "—"}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link href={`/donation-requests/${r._id}`} aria-label="View" className="rounded-lg bg-[#172B45] p-2 text-white hover:bg-[#8D263D]" title="View details"><Eye size={15} /></Link>
                    {canEdit && <Link href={`/dashboard/edit-donation-request/${r._id}`} aria-label="Edit" className="rounded-lg bg-slate-200 p-2 text-[#172B45] hover:bg-slate-300" title="Edit"><Pencil size={15} /></Link>}
                    {canDelete && <button onClick={() => onDelete?.(r)} disabled={busyId === r._id} aria-label="Delete" className="rounded-lg bg-red-100 p-2 text-red-700 hover:bg-red-200 disabled:opacity-50" title="Delete"><Trash2 size={15} /></button>}
                    {canStatus && r.status === "inprogress" && (
                      <>
                        <button onClick={() => onStatus?.(r, "done")} disabled={busyId === r._id} aria-label="Mark done" className="rounded-lg bg-[#39836A] p-2 text-white disabled:opacity-50" title="Mark done"><Check size={15} /></button>
                        <button onClick={() => onStatus?.(r, "canceled")} disabled={busyId === r._id} aria-label="Cancel" className="rounded-lg bg-[#8D263D] p-2 text-white disabled:opacity-50" title="Cancel"><X size={15} /></button>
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
  );
}
