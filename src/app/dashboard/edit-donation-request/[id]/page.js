"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import DonationForm, { emptyDonation, validateDonation } from "@/components/DonationForm";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

function EditDonationRequestInner({ params }) {
  const { id } = use(params);
  const { user, loading } = useDashboardUser();
  const router = useRouter();
  const [form, setForm] = useState(emptyDonation);
  const [requester, setRequester] = useState({ name: "", email: "" });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.status === "blocked") { setError("Your account is blocked."); return; }
    (async () => {
      try {
        const data = await apiFetch(`/api/donation-requests/${id}`, { auth: true });
        const r = data.request;
        if (user.role !== "admin" && r.requesterEmail !== user.email) {
          setError("Only the request owner or an admin can edit this request.");
          return;
        }
        setRequester({ name: r.requesterName || "", email: r.requesterEmail || "" });
        setForm({
          recipientName: r.recipientName || "", recipientDistrict: r.recipientDistrict || "", recipientUpazila: r.recipientUpazila || "",
          hospitalName: r.hospitalName || "", address: r.address || "", bloodGroup: r.bloodGroup || "",
          donationDate: r.donationDate || "", donationTime: r.donationTime || "", requestMessage: r.requestMessage || "",
          contactPhone: r.contactPhone || "", contactConsent: Boolean(r.contactPhone),
        });
        setReady(true);
      } catch (e) { setError(e.message || "Failed to load request."); }
    })();
  }, [user, id]);

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validateDonation(form);
    if (err) return toast.error(err);
    setSaving(true);
    try {
      await apiFetch(`/api/donation-requests/${id}`, { auth: true, method: "PUT", body: form });
      toast.success("Donation request updated successfully.");
      router.push(user.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests");
    } catch (e2) { toast.error(e2.message || "Failed to update request."); }
    finally { setSaving(false); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;
  if (error) return (
    <DashboardShell title="Edit Donation Request" user={user}>
      <div className="surface rounded-3xl px-6 py-12 text-center">
        <p className="font-semibold text-red-700">{error}</p>
        <Link href="/dashboard" className="mt-5 inline-block rounded-full bg-[#172B45] px-6 py-3 text-sm font-bold text-white hover:bg-[#8D263D]">Back to Dashboard</Link>
      </div>
    </DashboardShell>
  );
  if (!ready) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <DashboardShell title="Edit Donation Request" user={user}>
      <DonationForm value={form} onChange={setForm} onSubmit={handleSubmit} requesterName={requester.name} requesterEmail={requester.email} submitLabel="Save Changes" saving={saving} />
    </DashboardShell>
  );
}

export default function Page(props) { return <Suspense fallback={<div className="py-24 text-center text-[#46536A]">Loading...</div>}><EditDonationRequestInner {...props} /></Suspense>; }
