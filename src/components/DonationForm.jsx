"use client";

import LocationSelect from "@/components/LocationSelect";
import { BLOOD_GROUPS, inputCls, labelCls } from "@/lib/constants";

export const emptyDonation = {
  recipientName: "", recipientDistrict: "", recipientUpazila: "", hospitalName: "",
  address: "", bloodGroup: "", donationDate: "", donationTime: "", requestMessage: "",
};

export function validateDonation(v) {
  for (const [k, label] of Object.entries({
    recipientName: "Recipient name", recipientDistrict: "Recipient district", recipientUpazila: "Recipient upazila",
    hospitalName: "Hospital name", address: "Full address", bloodGroup: "Blood group",
    donationDate: "Donation date", donationTime: "Donation time", requestMessage: "Request message",
  })) {
    if (!String(v[k] || "").trim()) return `${label} is required.`;
  }
  if (!BLOOD_GROUPS.includes(v.bloodGroup)) return "Please select a valid blood group.";
  return null;
}

export default function DonationForm({ value, onChange, onSubmit, requesterName, requesterEmail, submitLabel, saving }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <form onSubmit={onSubmit} className="surface space-y-5 rounded-3xl p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="requesterName">Requester Name</label>
          <input id="requesterName" value={requesterName || ""} readOnly disabled className={`${inputCls} bg-slate-100 text-[#46536A]`} />
        </div>
        <div>
          <label className={labelCls} htmlFor="requesterEmail">Requester Email</label>
          <input id="requesterEmail" value={requesterEmail || ""} readOnly disabled className={`${inputCls} bg-slate-100 text-[#46536A]`} />
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="recipientName">Recipient Name</label>
        <input id="recipientName" required value={value.recipientName} onChange={(e) => set("recipientName", e.target.value)} placeholder="Patient / recipient name" className={inputCls} />
      </div>
      <LocationSelect
        district={value.recipientDistrict} upazila={value.recipientUpazila}
        onDistrict={(v) => set("recipientDistrict", v)} onUpazila={(v) => set("recipientUpazila", v)}
        districtLabel="Recipient District" upazilaLabel="Recipient Upazila"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="hospitalName">Hospital Name</label>
          <input id="hospitalName" required value={value.hospitalName} onChange={(e) => set("hospitalName", e.target.value)} placeholder="Hospital / clinic name" className={inputCls} />
        </div>
        <div>
          <label className={labelCls} htmlFor="bloodGroup">Blood Group</label>
          <select id="bloodGroup" required value={value.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} className={inputCls}>
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="address">Full Address</label>
        <input id="address" required value={value.address} onChange={(e) => set("address", e.target.value)} placeholder="Ward / road / landmark details" className={inputCls} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="donationDate">Donation Date</label>
          <input id="donationDate" type="date" required value={value.donationDate} onChange={(e) => set("donationDate", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls} htmlFor="donationTime">Donation Time</label>
          <input id="donationTime" type="time" required value={value.donationTime} onChange={(e) => set("donationTime", e.target.value)} className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="requestMessage">Request Message</label>
        <textarea id="requestMessage" required rows={4} value={value.requestMessage} onChange={(e) => set("requestMessage", e.target.value)} placeholder="Why is blood needed? Any special instructions…" className={inputCls} />
      </div>
      <p className="text-sm text-[#46536A]">Status will be set to <span className="font-bold text-[#172B45]">pending</span> automatically.</p>
      <button type="submit" disabled={saving} className="w-full rounded-full bg-[#8D263D] py-3.5 font-bold text-white hover:bg-[#172B45] disabled:opacity-60 sm:w-auto sm:px-10">{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}
