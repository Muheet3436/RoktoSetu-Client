"use client";

import { Suspense, use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BloodBadge, StatusBadge } from "@/components/RequestTable";
import { Loader2, MapPin, Calendar, Hospital, User, Mail, Heart, ArrowLeft, Check, X } from "lucide-react";
import { toast } from "sonner";

function DetailRow({ Icon, label, value }) {
  return (
    <div className="flex gap-3 border-b border-[#DCE3EA] py-3.5 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#8D263D]"><Icon size={17} /></span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="font-semibold text-[#172B45]">{value || "—"}</p>
      </div>
    </div>
  );
}

function DonationRequestDetailInner({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [busyStatus, setBusyStatus] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) router.replace(`/login?redirect=/donation-requests/${id}`);
  }, [isPending, session?.user, router, id]);

  const load = useCallback(async () => {
    if (!session?.user) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/api/donation-requests/${id}`, { auth: true });
      setRequest(data.request);
    } catch (e) { toast.error(e.message || "Failed to load donation request."); }
    finally { setLoading(false); }
  }, [session?.user, id]);

  useEffect(() => { load(); }, [load]);

  async function handleAccept() {
    setAccepting(true);
    try {
      const data = await apiFetch(`/api/donation-requests/${id}/accept`, { auth: true, method: "POST", body: {} });
      toast.success(data.message || "Donation accepted. Thank you!");
      setModal(false); load();
    } catch (e) { toast.error(e.message || "Failed to accept donation."); }
    finally { setAccepting(false); }
  }

  async function handleStatus(status) {
    setBusyStatus(true);
    try {
      await apiFetch(`/api/donation-requests/${id}/status`, { auth: true, method: "PATCH", body: { status } });
      toast.success(`Request marked as ${status}.`); load();
    } catch (e) { toast.error(e.message || "Status update failed."); }
    finally { setBusyStatus(false); }
  }

  if (isPending || loading || !session?.user) return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="mr-2 animate-spin" size={20} /> Loading donation request…</div>;
  if (!request) return <main className="mx-auto max-w-3xl px-5 py-16 text-center text-slate-500">Donation request not found.</main>;

  const me = session.user;
  const isOwner = request.requesterEmail === me.email;
  const isDonorAssigned = request.donorEmail === me.email;
  const canManageStatus = me.role === "admin" || me.role === "volunteer" || isOwner || isDonorAssigned;
  const canDonate = request.status === "pending" && me.role === "donor" && !isOwner;

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 lg:px-8">
      <Link href="/donation-requests" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8D263D] hover:underline"><ArrowLeft size={15} /> Back to requests</Link>
      <div className="surface mt-5 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#172B45] sm:text-3xl">{request.recipientName}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-slate-500"><MapPin size={15} /> {request.address}, {request.recipientUpazila}, {request.recipientDistrict}</p>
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
          {(request.status === "inprogress" || request.status === "done") && request.donorName && (
            <DetailRow Icon={Mail} label="Donor" value={`${request.donorName} (${request.donorEmail})`} />
          )}
        </div>

        {canDonate && (
          <button onClick={() => setModal(true)} className="mt-6 w-full rounded-full bg-[#8D263D] py-3.5 font-bold text-white hover:bg-[#172B45] transition sm:w-auto sm:px-10">Donate Blood</button>
        )}
        {request.status === "pending" && !canDonate && (
          <p className="mt-6 text-sm text-slate-500">{isOwner ? "This is your request — waiting for a donor to accept it." : "Only registered donors can accept this request."}</p>
        )}
        {canManageStatus && request.status === "inprogress" && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => handleStatus("done")} disabled={busyStatus} className="inline-flex items-center gap-2 rounded-full bg-[#39836A] px-6 py-3 font-bold text-white disabled:opacity-60"><Check size={16} /> Mark as Done</button>
            <button onClick={() => handleStatus("canceled")} disabled={busyStatus} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-6 py-3 font-bold text-white disabled:opacity-60"><X size={16} /> Cancel Request</button>
          </div>
        )}
        {(isOwner || me.role === "admin") && (
          <Link href={`/dashboard/edit-donation-request/${request._id}`} className="mt-4 inline-block text-sm font-bold text-[#8D263D] hover:underline">Edit this request</Link>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Confirm donation">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <h2 className="text-xl font-extrabold text-[#172B45]">Confirm your donation</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">You are about to accept the donation request for <strong>{request.recipientName}</strong> ({request.bloodGroup}) on {request.donationDate} at {request.donationTime}. Your donor information will be saved on this request.</p>
            <div className="mt-5 space-y-2 rounded-2xl bg-[#F7F8FA] p-4 text-sm">
              <p><span className="font-bold text-slate-500">Donor name:</span> <span className="font-semibold text-[#172B45]">{me.name}</span> <span className="text-xs text-slate-400">(read only)</span></p>
              <p className="break-all"><span className="font-bold text-slate-500">Donor email:</span> <span className="font-semibold text-[#172B45]">{me.email}</span> <span className="text-xs text-slate-400">(read only)</span></p>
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

export default function Page(props) { return <Suspense fallback={<div className="py-24 text-center text-slate-500">Loading...</div>}><DonationRequestDetailInner {...props} /></Suspense>; }
