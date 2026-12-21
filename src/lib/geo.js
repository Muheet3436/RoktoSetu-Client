import geoData from "./geo-data.json";

// Source: https://github.com/nuhil/bangladesh-geocode
// (districts/districts.json + upazilas/upazilas.json, stored locally in geo-data.json).
// District IDs are strings in the source; upazila.district_id references them —
// always compare with String(id) so "47" and 47 behave identically.
// The application stores district/upazila NAMES (existing DB compatibility);
// helpers below accept either a name or an ID and resolve to canonical names.

// Districts sorted alphabetically by name: [{ id, name }]
export const DISTRICTS = [...geoData.districts].sort((a, b) => a.name.localeCompare(b.name));
export const DISTRICT_NAMES = DISTRICTS.map((d) => d.name);

const districtById = new Map(DISTRICTS.map((d) => [String(d.id), d]));
const districtByName = new Map(DISTRICTS.map((d) => [d.name, d]));

const upazilasByDistrictId = new Map();
for (const u of geoData.upazilas) {
  const key = String(u.district_id);
  if (!upazilasByDistrictId.has(key)) upazilasByDistrictId.set(key, []);
  upazilasByDistrictId.get(key).push(u);
}
for (const list of upazilasByDistrictId.values()) list.sort((a, b) => a.name.localeCompare(b.name));

// Resolve a district given as name or ID (string or number) to its district record.
export function getDistrict(district) {
  if (district === undefined || district === null || district === "") return null;
  return districtByName.get(String(district)) || districtById.get(String(district)) || null;
}

export const isValidDistrict = (district) => Boolean(getDistrict(district));

// Upazila records ({ id, district_id, name }) for a district name or ID, alphabetical.
export function getUpazilaRecords(district) {
  const d = getDistrict(district);
  return d ? upazilasByDistrictId.get(String(d.id)) || [] : [];
}

// Upazila names for a district name or ID, alphabetical.
export const getUpazilas = (district) => getUpazilaRecords(district).map((u) => u.name);

export const isValidUpazila = (district, upazila) =>
  getUpazilas(district).includes(String(upazila || "").trim());

// Validate a district/upazila pair. Returns an error message or null when valid.
// With allowEmpty, both-empty is valid (optional location), but a half-filled pair is not.
export function validateLocation(district, upazila, { allowEmpty = false } = {}) {
  const d = String(district || "").trim();
  const u = String(upazila || "").trim();
  if (allowEmpty && !d && !u) return null;
  if (!d) return "Please select a district.";
  if (!getDistrict(d)) return "Please select a valid district.";
  if (!u) return "Please select an upazila.";
  if (!isValidUpazila(d, u)) return "Please select an upazila that belongs to the selected district.";
  return null;
}
