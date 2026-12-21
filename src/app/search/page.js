"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import LocationSelect from "@/components/LocationSelect";
import { BLOOD_GROUPS, inputCls, labelCls } from "@/lib/constants";
import { Search, MapPin, Mail, Loader2, AlertCircle, LockKeyhole } from "lucide-react";

export default function SearchDonorsPage() {
  const { data: session } = authClient.useSession();
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState(null);
  const [authedView, setAuthedView] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const signedIn = Boolean(session?.user && session.user.status !== "blocked");

  async function handleSearch(e) {
    e.preventDefault();
    setSearching(true); setError(""); setResults(null);
    try {
      const q = new URLSearchParams();
      if (bloodGroup) q.set("bloodGroup", bloodGroup);
      if (district) q.set("district", district);
      if (upazila) q.set("upazila", upazila);
      const data = await apiFetch(`/api/donors/search?${q}`, { auth: signedIn });
      setResults(data.donors || []);
      setAuthedView(Boolean(data.authenticated));
    } catch (err) {
      setResults([]);
      setError(err.message || "Donor search failed. Please try again.");
    } finally { setSearching(false); }
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Find donors</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#172B45] sm:text-4xl">Search Donors</h1>
      <p className="mt-2 max-w-2xl text-[#354052]">Search active, eligible registered donors by blood group and location. No results are shown until you submit a search.</p>

      <form onSubmit={handleSearch} className="surface mt-8 space-y-5 rounded-3xl p-6 sm:p-8">
        <div>
          <label className={labelCls} htmlFor="bloodGroup">Blood Group</label>
          <select id="bloodGroup" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className={inputCls}>
            <option value="">Any blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <LocationSelect district={district} upazila={upazila} onChange={({ district: d, upazila: u }) => { setDistrict(d); setUpazila(u); }} required={false} />
        <button disabled={searching} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-8 py-3.5 font-bold text-white hover:bg-[#172B45] disabled:opacity-60 transition">
          {searching ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />} {searching ? "Searching…" : "Search Donors"}
        </button>
      </form>

      {error ? (
        <div className="surface mt-8 rounded-3xl border-red-200 px-6 py-10 text-center" role="alert">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700"><AlertCircle size={22} /></span>
          <p className="mt-3 font-bold text-red-700">{error}</p>
          <p className="mt-1 text-sm text-[#46536A]">Please try again in a moment.</p>
        </div>
      ) : searching ? (
        <div className="surface mt-8 flex items-center justify-center gap-2 rounded-3xl px-6 py-12 text-[#46536A]"><Loader2 className="animate-spin" size={20} /> Searching active donors…</div>
      ) : results === null ? (
        <div className="surface mt-8 rounded-3xl px-6 py-12 text-center text-[#46536A]">Choose a blood group and location, then press <span className="font-bold text-[#172B45]">Search Donors</span> to see matching donors.</div>
      ) : results.length ? (
        <>
          <p className="mt-8 text-sm font-bold text-[#354052]" aria-live="polite">{results.length} matching active donor{results.length === 1 ? "" : "s"} found</p>
          <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((d) => (
              <article key={d._id} className="surface rounded-3xl p-6">
                <div className="flex items-center gap-4">
                  {d.image ? <Image src={d.image} alt="" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover ring-2 ring-[#8D263D]/20" /> : <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#172B45] text-lg font-extrabold text-white">{(d.name || "D").charAt(0).toUpperCase()}</span>}
                  <div className="min-w-0">
                    <h2 className="truncate font-extrabold text-[#172B45]">{d.name}</h2>
                    <span className="mt-1 inline-flex rounded-full bg-[#8D263D] px-2.5 py-1 text-xs font-extrabold text-white">{d.bloodGroup || "—"}</span>
                  </div>
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-sm text-[#354052]"><MapPin size={14} className="shrink-0" /> {d.upazila || "—"}{d.district ? `, ${d.district}` : ""}</p>
                {d.email && authedView ? (
                  <p className="mt-1.5 flex items-center gap-1.5 break-all text-sm text-[#354052]"><Mail size={14} className="shrink-0" /> <a href={`mailto:${d.email}`} className="font-semibold text-[#8D263D] hover:underline">{d.email}</a></p>
                ) : (
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#46536A]"><LockKeyhole size={14} className="shrink-0" /> <Link href="/login?redirect=/search" className="font-semibold text-[#8D263D] hover:underline">Login to view contact email</Link></p>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="surface mt-8 rounded-3xl px-6 py-12 text-center text-[#46536A]">No active donors match your search. Try a different blood group, district or upazila.</div>
      )}

      <p className="mt-8 text-center text-sm text-[#46536A]">
        Can&apos;t find a donor?{" "}
        {signedIn && session?.user?.role !== "volunteer" ? (
          <Link href="/dashboard/create-donation-request" className="font-bold text-[#8D263D] hover:underline">Post a donation request</Link>
        ) : signedIn ? (
          <Link href="/dashboard/all-blood-donation-request" className="font-bold text-[#8D263D] hover:underline">View donation requests in your dashboard</Link>
        ) : (
          <Link href="/login?redirect=/dashboard/create-donation-request" className="font-bold text-[#8D263D] hover:underline">Login to post a donation request</Link>
        )}
      </p>
    </main>
  );
}
