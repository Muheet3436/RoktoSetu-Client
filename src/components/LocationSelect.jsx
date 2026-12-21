"use client";
import { useId } from "react";
import { DISTRICTS, getUpazilas } from "@/lib/geo";
import { inputCls, labelCls } from "@/lib/constants";

// Dependent district -> upazila selectors (Bangladesh geo data).
// Single atomic onChange({ district, upazila }): changing the district always
// resets the upazila in the SAME update, so callers can never reintroduce the
// stale-snapshot bug where two sequential setState calls overwrote each other.
export default function LocationSelect({
  district, upazila, onChange,
  districtLabel = "District", upazilaLabel = "Upazila", required = true,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const districtId = `district-select-${uid}`;
  const upazilaId = `upazila-select-${uid}`;
  const upazilas = getUpazilas(district);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={labelCls} htmlFor={districtId}>{districtLabel}</label>
        <select id={districtId} required={required} value={district || ""} onChange={(e) => onChange({ district: e.target.value, upazila: "" })} className={inputCls}>
          <option value="">Select district</option>
          {DISTRICTS.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor={upazilaId}>{upazilaLabel}</label>
        <select id={upazilaId} required={required} value={upazila || ""} onChange={(e) => onChange({ district: district || "", upazila: e.target.value })} disabled={!district} className={`${inputCls} disabled:opacity-50`}>
          <option value="">{district ? "Select upazila" : "Select district first"}</option>
          {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
      </div>
    </div>
  );
}
