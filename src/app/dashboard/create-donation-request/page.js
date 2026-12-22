"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import DonationForm, { emptyDonation, validateDonation } from "@/components/DonationForm";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CreateDonationRequestPage() {
  const { user, loading } = useDashboardUser();
  const router = useRouter();
  const [form, setForm] = useState(emptyDonation);
  const [saving, setSaving] = useState(false);
  // Set after a successful create: the next time this page is shown (remount,
  // router-cache restore, bfcache, or window refocus) the editable fields
  // must start empty again. Requester name/email stay derived from the
  // signed-in user and are unaffected.
  const justSubmittedRef = useRef(false);

  useEffect(() => {
    const resetIfSubmitted = () => {
      if (!justSubmittedRef.current) return;
      justSubmittedRef.current = false;
      setForm(emptyDonation);
    };
    resetIfSubmitted();
    window.addEventListener("focus", resetIfSubmitted);
    window.addEventListener("pageshow", resetIfSubmitted);
    return () => {
      window.removeEventListener("focus", resetIfSubmitted);
      window.removeEventListener("pageshow", resetIfSubmitted);
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validateDonation(form);
    if (err) return toast.error(err);
    setSaving(true);
    try {
      await apiFetch("/api/donation-requests", { auth: true, method: "POST", body: form });
      // Reset ALL editable fields immediately (dependent district/upazila
      // selectors follow from the cleared form state), then navigate.
      // On failure the entered values are preserved for retry.
      justSubmittedRef.current = true;
      setForm(emptyDonation);
      toast.success("Donation request created successfully.");
      router.push("/dashboard/my-donation-requests");
    } catch (e2) { toast.error(e2.message || "Failed to create donation request."); }
    finally { setSaving(false); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <DashboardShell title="Create Donation Request" user={user}>
      {user.role === "volunteer" ? (
        <div className="surface rounded-3xl px-6 py-12 text-center text-red-700">Volunteers can view and update donation request statuses, but cannot create donation requests.</div>
      ) : user.status === "blocked" ? (
        <div className="surface rounded-3xl px-6 py-12 text-center text-red-700">Your account is blocked and cannot create donation requests. Please contact an administrator.</div>
      ) : (
        <DonationForm value={form} onChange={setForm} onSubmit={handleSubmit} requesterName={user.name} requesterEmail={user.email} submitLabel="Create Request" saving={saving} />
      )}
    </DashboardShell>
  );
}
