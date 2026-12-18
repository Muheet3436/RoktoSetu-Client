"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const data = await apiFetch(`/api/donation-requests/${id}`, { auth: true });
        const r = data.request;
        setForm({
          recipientName: r.recipientName || "", recipientDistrict: r.recipientDistrict || "", recipientUpazila: r.recipientUpazila || "",
          hospitalName: r.hospitalName || "", address: r.address || "", bloodGroup: r.bloodGroup || "",
          donationDate: r.donationDate || "", donationTime: r.donationTime || "", requestMessage: r.requestMessage || "",
        });
        setReady(true);
      } catch (e) { toast.error(e.message || "Failed to load request."); }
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
      router.push(user.role === "donor" ? "/dashboard/my-donation-requests" : "/dashboard/all-blood-donation-request");
    } catch (e2) { toast.error(e2.message || "Failed to update request."); }
    finally { setSaving(false); }
  }

  if (loading || !user || !ready) return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <DashboardShell title="Edit Donation Request" user={user}>
      <DonationForm value={form} onChange={setForm} onSubmit={handleSubmit} requesterName={user.name} requesterEmail={user.email} submitLabel="Save Changes" saving={saving} />
    </DashboardShell>
  );
}

export default function Page(props) { return <Suspense fallback={<div className="py-24 text-center text-slate-500">Loading...</div>}><EditDonationRequestInner {...props} /></Suspense>; }
