"use client";
import { DISTRICTS, getUpazilas } from "@/lib/geo";
import { inputCls, labelCls } from "@/lib/constants";

// Dependent district -> upazila selectors (Bangladesh geo data).
export default function LocationSelect({
  district, upazila, onDistrict, onUpazila,
  districtLabel = "District", upazilaLabel = "Upazila", required = true,
}) {
  const upazilas = getUpazilas(district);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={labelCls} htmlFor="district-select">{districtLabel}</label>
        <select id="district-select" required={required} value={district} onChange={(e) => { onDistrict(e.target.value); onUpazila(""); }} className={inputCls}>
          <option value="">Select district</option>
          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor="upazila-select">{upazilaLabel}</label>
        <select id="upazila-select" required={required} value={upazila} onChange={(e) => onUpazila(e.target.value)} disabled={!district} className={`${inputCls} disabled:opacity-50`}>
          <option value="">{district ? "Select upazila" : "Select district first"}</option>
          {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
      </div>
    </div>
  );
}
