"use client";

import { Suspense, use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BloodBadge, StatusBadge } from "@/components/RequestTable";
import { Loader2, MapPin, Calendar, Hospital, User, Mail, Heart, ArrowLeft, Check, X, RotateCcw } from "lucide-react";
import { toast } from "sonner";

function DetailRow({ Icon, label, value }) {
  return (
    <div className="flex gap-3 border-b border-[#DCE3EA] py-3.5 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#8D263D]"><Icon size={17} /></span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-[#46536A]">{label}</p>
        <p className="font-semibold break-words text-[#172B45]">{value || "—"}</p>
      </div>
    </div>
  );
}

function DonationRequestDetailInner({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [request, setRequest] = useState(null);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [busyStatus, setBusyStatus] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) router.replace(`/login?redirect=/donation-requests/${id}`);
  }, [isPending, session?.user, router, id]);

  const load = useCallback(async () => {
    if (!session?.user) return;
    setLoading(true); setError("");
    try {
      // /api/me returns the authoritative database role/status (never trust client claims).
      const [rRes, mRes] = await Promise.allSettled([
        apiFetch(`/api/donation-requests/${id}`, { auth: true }),
        apiFetch("/api/me", { auth: true }),
      ]);
      if (mRes.status === "fulfilled") setMe(mRes.value.user);
      if (rRes.status === "fulfilled") setRequest(rRes.value.request);
      else setError(rRes.reason?.message || "Failed to load donation request.");
    } catch (e) { setError(e.message || "Failed to load donation request."); }
    finally { setLoading(false); }
  }, [session?.user, id]);

  useEffect(() => { load(); }, [load]);

  async function handleAccept() {
    setAccepting(true);
    try {
      const data = await apiFetch(`/api/donation-requests/${id}/accept`, { auth: true, method: "POST", body: {} });
      toast.success(data.message || "Donation accepted. Thank you!");
      setRequest(data.request);
      setModal(false);
    } catch (e) {
      toast.error(e.message || "Failed to accept donation.");
      await load();
    } finally { setAccepting(false); }
  }

  async function handleStatus(status) {
    const label = status === "done" ? "Done" : "Canceled";
    if (!confirm(`Mark this donation request as ${label}? This cannot be undone.`)) return;
    setBusyStatus(true);
    try {
      await apiFetch(`/api/donation-requests/${id}/status`, { auth: true, method: "PATCH", body: { status } });
      toast.success(`Request marked as ${label.toLowerCase()}.`);
      await load();
    } catch (e) { toast.error(e.message || "Status update failed."); }
    finally { setBusyStatus(false); }
  }

  async function handleReopen() {
    if (!confirm("The previous donor cancelled this donation. Does the recipient still need blood? Reopening will make this request available to other donors.")) return;
    setBusyStatus(true);
    try {
      const data = await apiFetch(`/api/donation-requests/${id}/reopen`, { auth: true, method: "POST", body: {} });
      toast.success(data.message || "Donation request reopened successfully.");
      await load();
    } catch (e) { toast.error(e.message || "Failed to reopen donation request."); }
    finally { setBusyStatus(false); }
  }

  if (isPending || !session?.user || loading) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading donation request…</div>;
  if (error || !request || !me) return (
    <main className="mx-auto max-w-3xl px-5 py-16 text-center">
      <div className="surface rounded-3xl px-6 py-12">
        <p className="font-bold text-red-700" role="alert">{error || "Donation request not found."}</p>
        <Link href="/donation-requests" className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#172B45] px-6 py-3 text-sm font-bold text-white hover:bg-[#8D263D]"><ArrowLeft size={15} /> Back to requests</Link>
      </div>
    </main>
  );

  const isOwner = request.requesterEmail === me.email;
  const isDonorAssigned = request.donorEmail === me.email;
  const canManageStatus = me.role === "admin" || me.role === "volunteer" || isOwner || isDonorAssigned;
  const canDonate = request.status === "pending" && me.role === "donor" && !isOwner && me.status !== "blocked";
  // Admins may additionally donate — but only to pending requests created by
  // registered donors (never their own, another admin's, or a volunteer's).
  // The backend re-verifies the requester's role on accept.
  const canAdminDonate = request.status === "pending" && me.role === "admin" && !isOwner && me.status !== "blocked" && request.requesterRole === "donor";

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 lg:px-8">
      <Link href="/donation-requests" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8D263D] hover:underline"><ArrowLeft size={15} /> Back to requests</Link>
      <div className="surface mt-5 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#172B45] sm:text-3xl">{request.recipientName}</h1>
            <p className="mt-1 flex items-start gap-1.5 text-[#46536A]"><MapPin size={15} className="mt-1 shrink-0" /> <span>{request.address}, {request.recipientUpazila}, {request.recipientDistrict}</span></p>
          </div>
          <div className="flex items-center gap-2">
            <BloodBadge group={request.bloodGroup} />
            <StatusBadge status={request.status} />
          </div>
        </div>
        <div className="mt-4">
          <DetailRow Icon={Hospital} label="Hospital" value={request.hospitalName} />
          <DetailRow Icon={Calendar} label="Donation date & time" value={`${request.donationDate} at ${request.donationTime}`} />
          <DetailRow Icon={User} label="Requester" value={`${request.requesterName} (${request.requesterEmail})`} />
          <DetailRow Icon={Heart} label="Request message" value={request.requestMessage} />
          {(request.status === "inprogress" || request.status === "done") && (request.donorName || request.donorEmail) && (
            <DetailRow Icon={Mail} label="Donor" value={[request.donorName, request.donorEmail].filter(Boolean).join(" · ")} />
          )}
          {request.status === "canceled" && (request.cancellationHistory?.length > 0) && (() => {
            const last = request.cancellationHistory[request.cancellationHistory.length - 1];
            return (last?.donorName || last?.donorEmail) ? <DetailRow Icon={Mail} label="Previous Donor (Cancelled)" value={[last.donorName, last.donorEmail].filter(Boolean).join(" · ")} /> : null;
          })()}
        </div>

        {canDonate && (
          <button onClick={() => setModal(true)} className="mt-6 w-full rounded-full bg-[#8D263D] py-3.5 font-bold text-white hover:bg-[#172B45] transition sm:w-auto sm:px-10">Donate Blood</button>
        )}
        {request.status === "pending" && !canDonate && !canAdminDonate && me.status !== "blocked" && (
          <p className="mt-6 text-sm text-[#46536A]">
            {isOwner ? "This is your request — waiting for a donor to accept it." : me.role !== "donor" ? "Only registered donors can accept this request." : "This request is not available for donation."}
          </p>
        )}
        {canManageStatus && request.status === "inprogress" && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => handleStatus("done")} disabled={busyStatus} className="inline-flex items-center gap-2 rounded-full bg-[#39836A] px-6 py-3 font-bold text-white disabled:opacity-60"><Check size={16} /> Mark as Done</button>
            <button onClick={() => handleStatus("canceled")} disabled={busyStatus} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-6 py-3 font-bold text-white disabled:opacity-60"><X size={16} /> Cancel Request</button>
          </div>
        )}
        {request.status === "canceled" && (isOwner || me.role === "admin") && (
          <div className="mt-6">
            <button onClick={handleReopen} disabled={busyStatus} className="inline-flex items-center gap-2 rounded-full bg-[#172B45] px-6 py-3 font-bold text-white hover:bg-[#39836A] disabled:opacity-60"><RotateCcw size={16} /> Reopen Request</button>
            <p className="mt-2 text-sm text-[#46536A]">This request was canceled by the previous donor. Reopen it to make it available to other donors again.</p>
          </div>
        )}
        {(isOwner || me.role === "admin") && (
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link href={`/dashboard/edit-donation-request/${request._id}`} className="inline-block text-sm font-bold text-[#8D263D] hover:underline">Edit this request</Link>
            {canAdminDonate && (
              <button type="button" onClick={() => setModal(true)} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#172B45]">Donate Blood</button>
            )}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="confirm-donation-title">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <h2 id="confirm-donation-title" className="text-xl font-extrabold text-[#172B45]">Confirm your donation</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#354052]">You are about to accept the donation request for <strong>{request.recipientName}</strong> ({request.bloodGroup}) on {request.donationDate} at {request.donationTime}. Your donor information will be saved on this request.</p>
            <div className="mt-5 space-y-2 rounded-2xl bg-[#F7F8FA] p-4 text-sm">
              <label className="block">
                <span className="font-bold text-[#46536A]">Donor name (read only)</span>
                <input readOnly value={me.name || ""} className="mt-1 w-full rounded-xl border border-[#DCE3EA] bg-slate-100 px-3 py-2 font-semibold text-[#172B45]" />
              </label>
              <label className="block">
                <span className="font-bold text-[#46536A]">Donor email (read only)</span>
                <input readOnly value={me.email || ""} className="mt-1 w-full rounded-xl border border-[#DCE3EA] bg-slate-100 px-3 py-2 font-semibold text-[#172B45]" />
              </label>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setModal(false)} disabled={accepting} className="flex-1 rounded-full border border-[#DCE3EA] py-3 font-bold text-[#172B45] hover:bg-[#F7F8FA] disabled:opacity-50">Cancel</button>
              <button onClick={handleAccept} disabled={accepting} className="flex-1 rounded-full bg-[#8D263D] py-3 font-bold text-white hover:bg-[#172B45] disabled:opacity-50">{accepting ? "Confirming…" : "Confirm Donation"}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function Page(props) { return <Suspense fallback={<div className="py-24 text-center text-[#46536A]">Loading...</div>}><DonationRequestDetailInner {...props} /></Suspense>; }
