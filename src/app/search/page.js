"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import LocationSelect from "@/components/LocationSelect";
import { BLOOD_GROUPS, inputCls, labelCls } from "@/lib/constants";
import { Search, MapPin, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SearchDonorsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/login?redirect=/search");
  }, [isPending, session?.user, router]);

  async function handleSearch(e) {
    e.preventDefault();
    setSearching(true); setResults(null);
    try {
      const q = new URLSearchParams();
      if (bloodGroup) q.set("bloodGroup", bloodGroup);
      if (district) q.set("district", district);
      if (upazila) q.set("upazila", upazila);
      const data = await apiFetch(`/api/donors/search?${q}`, { auth: true });
      setResults(data.donors || []);
    } catch (err) { toast.error(err.message || "Donor search failed."); }
    finally { setSearching(false); }
  }

  if (isPending || !session?.user) return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Find donors</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#172B45] sm:text-4xl">Search Donors</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Search active registered donors by blood group and location. No results are shown until you search.</p>

      <form onSubmit={handleSearch} className="surface mt-8 space-y-5 rounded-3xl p-6 sm:p-8">
        <div>
          <label className={labelCls} htmlFor="bloodGroup">Blood Group</label>
          <select id="bloodGroup" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className={inputCls}>
            <option value="">Any blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <LocationSelect district={district} upazila={upazila} onDistrict={setDistrict} onUpazila={setUpazila} />
        <button disabled={searching} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-8 py-3.5 font-bold text-white hover:bg-[#172B45] disabled:opacity-60"><Search size={17} /> {searching ? "Searching…" : "Search Donors"}</button>
      </form>

      {results === null ? (
        <div className="surface mt-8 rounded-3xl px-6 py-12 text-center text-slate-500">Use the form above to find matching donors.</div>
      ) : results.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((d) => (
            <article key={d._id} className="surface rounded-3xl p-6">
              <div className="flex items-center gap-4">
                {d.image ? <Image src={d.image} alt="" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover ring-2 ring-[#8D263D]/20" /> : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#172B45] text-lg font-extrabold text-white">{(d.name || "D").charAt(0).toUpperCase()}</span>}
                <div className="min-w-0">
                  <h2 className="truncate font-extrabold text-[#172B45]">{d.name}</h2>
                  <span className="mt-1 inline-flex rounded-full bg-[#8D263D] px-2.5 py-1 text-xs font-extrabold text-white">{d.bloodGroup || "—"}</span>
                </div>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-sm text-slate-600"><MapPin size={14} className="shrink-0" /> {d.upazila || "—"}{d.district ? `, ${d.district}` : ""}</p>
              {d.email && <p className="mt-1.5 flex items-center gap-1.5 break-all text-sm text-slate-600"><Mail size={14} className="shrink-0" /> <a href={`mailto:${d.email}`} className="font-semibold text-[#8D263D] hover:underline">{d.email}</a></p>}
            </article>
          ))}
        </div>
      ) : (
        <div className="surface mt-8 rounded-3xl px-6 py-12 text-center text-slate-500">No active donors match your search. Try different criteria.</div>
      )}
      <p className="mt-8 text-center text-sm text-slate-500">Can&apos;t find a donor? <Link href="/dashboard/create-donation-request" className="font-bold text-[#8D263D] hover:underline">Post a donation request</Link></p>
    </main>
  );
}
