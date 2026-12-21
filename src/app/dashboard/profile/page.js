"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import ImageUpload from "@/components/ImageUpload";
import LocationSelect from "@/components/LocationSelect";
import { apiFetch, formatDate } from "@/lib/api";
import { BLOOD_GROUPS, inputCls, labelCls } from "@/lib/constants";
import { validateLocation } from "@/lib/geo";
import { Pencil, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

function Row({ label, value }) {
  return (
    <div className="grid gap-1 border-b border-[#DCE3EA] py-3.5 sm:grid-cols-[180px_1fr]">
      <span className="text-sm font-bold text-[#46536A]">{label}</span>
      <span className="font-semibold text-[#172B45]">{value || "—"}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { user, loading, refresh } = useDashboardUser();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", image: "", bloodGroup: "", district: "", upazila: "" });

  useEffect(() => {
    if (user) setForm({ name: user.name || "", image: user.image || "", bloodGroup: user.bloodGroup || "", district: user.district || "", upazila: user.upazila || "" });
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name cannot be empty.");
    if (form.bloodGroup && !BLOOD_GROUPS.includes(form.bloodGroup)) return toast.error("Invalid blood group.");
    const locationError = validateLocation(form.district, form.upazila, { allowEmpty: true });
    if (locationError) return toast.error(locationError);
    setSaving(true);
    try {
      await apiFetch("/api/me", { auth: true, method: "PATCH", body: form });
      toast.success("Profile updated successfully.");
      setEditing(false);
      await refresh();
    } catch (err) { toast.error(err.message || "Failed to update profile."); }
    finally { setSaving(false); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading profile…</div>;

  return (
    <DashboardShell title="My Profile" user={user}>
      <div className="surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          {user.image ? (
            <Image src={user.image} alt={user.name || "Profile"} width={88} height={88} unoptimized className="h-22 w-22 rounded-full object-cover ring-4 ring-[#8D263D]/15" />
          ) : (
            <span className="flex h-22 w-22 items-center justify-center rounded-full bg-[#8D263D] text-3xl font-extrabold text-white">{(user.name || "U").charAt(0).toUpperCase()}</span>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-extrabold text-[#172B45]">{user.name}</h2>
            <p className="truncate text-[#46536A]">{user.email}</p>
            <span className="mt-2 inline-flex rounded-full bg-[#172B45] px-3 py-1 text-xs font-bold capitalize text-white">{user.role}</span>
            {user.bloodGroup && <span className="ml-2 inline-flex rounded-full bg-[#8D263D] px-3 py-1 text-xs font-extrabold text-white">{user.bloodGroup}</span>}
            <span className={`ml-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${user.status === "blocked" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`}>{user.status}</span>
          </div>
          {!editing && (
            <button onClick={() => setEditing(true)} className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#172B45]"><Pencil size={15} /> Edit Profile</button>
          )}
        </div>

        {!editing ? (
          <div className="mt-6">
            <Row label="Name" value={user.name} />
            <Row label="Email (cannot be changed)" value={user.email} />
            <Row label="Blood Group" value={user.bloodGroup} />
            <Row label="District" value={user.district} />
            <Row label="Upazila" value={user.upazila} />
            <Row label="Role" value={user.role} />
            <Row label="Status" value={user.status} />
            <Row label="Member since" value={formatDate(user.createdAt)} />
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div>
              <label className={labelCls} htmlFor="name">Name</label>
              <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="email">Email</label>
              <input id="email" value={user.email} readOnly disabled className={`${inputCls} bg-slate-100 text-[#46536A]`} />
              <p className="mt-1 text-xs text-[#46536A]">Email cannot be changed.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="bloodGroup">Blood Group</label>
              <select id="bloodGroup" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className={inputCls}>
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <p className="mt-1 text-xs text-[#46536A]">Shown on your donor card when patients search for donors.</p>
            </div>
            <LocationSelect district={form.district} upazila={form.upazila} required={false} onChange={({ district: d, upazila: u }) => setForm((f) => ({ ...f, district: d, upazila: u }))} />
            <ImageUpload value={form.image} onChange={(v) => setForm((f) => ({ ...f, image: v }))} label="Avatar" />
            <div className="flex flex-wrap gap-3">
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#39836A] px-6 py-3 font-bold text-white hover:bg-[#2f6b56] disabled:opacity-60"><Save size={16} /> {saving ? "Saving…" : "Save Changes"}</button>
              <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-[#DCE3EA] px-6 py-3 font-bold text-[#172B45] hover:bg-[#F7F8FA]">Cancel</button>
            </div>
          </form>
        )}
      </div>
    </DashboardShell>
  );
}
