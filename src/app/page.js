"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { BloodBadge } from "@/components/RequestTable";
import { BloodDrop } from "@/components/Navbar";
import { Search, UserPlus, HeartHandshake, ClipboardList, ArrowRight, ShieldCheck, MapPin, Calendar, Droplets, Send } from "lucide-react";
import { toast } from "sonner";

const inputCls = "w-full rounded-xl border border-[#DCE3EA] bg-white px-4 py-3 text-[0.95rem] font-medium outline-none focus:border-[#8D263D]";

const STEPS = [
  { Icon: UserPlus, title: "Join as a donor", text: "Register with your blood group and location so hospitals can find you." },
  { Icon: ClipboardList, title: "Post or find a request", text: "Create a verified donation request, or browse pending requests near you." },
  { Icon: HeartHandshake, title: "Donate & save lives", text: "Accept a request, donate at the hospital, and mark it done to complete the circle." },
];

export default function HomePage() {
  const { data: session } = authClient.useSession();
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [s, f] = await Promise.all([apiFetch("/api/public/stats"), apiFetch("/api/public/requests/featured")]);
        setStats(s.stats); setFeatured(f.requests || []);
      } catch { /* empty states below */ }
    })();
  }, []);

  async function submitContact(e) {
    e.preventDefault();
    setSending(true);
    try {
      const data = await apiFetch("/api/contact", { method: "POST", body: contact });
      toast.success(data.message || "Message sent.");
      setContact({ name: "", email: "", message: "" });
    } catch (err) { toast.error(err.message || "Failed to send message."); }
    finally { setSending(false); }
  }

  const statCards = [
    { label: "Registered Donors", value: stats?.totalDonors ?? 0 },
    { label: "Donation Requests", value: stats?.totalRequests ?? 0 },
    { label: "Pending Requests", value: stats?.pendingRequests ?? 0 },
    { label: "Total Funding", value: stats?.totalFundingBdt > 0 ? `৳${Number(stats.totalFundingBdt).toLocaleString()}` : `$${Number(stats?.totalFunding || 0).toLocaleString()}` },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#172B45] text-white">
        <div className="texture-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#D96C70]"><BloodDrop size={13} /> RoktoSetu</p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">Connecting Lives.<br /><span className="text-[#D96C70]">Inspiring Hope.</span></h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#DCE4EF]">A trusted bridge between blood donors, patients, hospitals and volunteers across Bangladesh. Find a donor, post an urgent request, or support the mission.</p>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <Link href={session?.user ? "/dashboard" : "/register"} className="inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-full bg-[#8D263D] px-3 py-3 text-sm font-bold shadow-lg transition hover:bg-[#a8324c] sm:w-auto sm:px-7 sm:py-3.5 sm:text-base"><UserPlus size={18} className="shrink-0" /> {session?.user ? "Go to Dashboard" : "Join as a Donor"}</Link>
              <Link href={session?.user ? (session.user.role === "volunteer" ? "/dashboard/all-blood-donation-request" : "/dashboard/create-donation-request") : "/search"} className="inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-full bg-white px-3 py-3 text-sm font-bold text-[#172B45] transition hover:bg-[#F7F8FA] sm:w-auto sm:px-7 sm:py-3.5 sm:text-base"><Search size={18} className="shrink-0" /> {session?.user ? (session.user.role === "volunteer" ? "View Requests" : "Post a Request") : "Search Donors"}</Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-[#C9D4E2]"><ShieldCheck size={16} className="text-[#39836A]" /> Verified accounts · Role-based access · Secure donations</p>
          </div>
          <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
            <div className="surface relative overflow-hidden rounded-[2rem] p-8 text-[#202938] shadow-2xl">
              <div className="texture-dots absolute inset-0 opacity-40" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8D263D] text-white float-soft"><BloodDrop size={28} /></span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Live network</span>
                </div>
                <div className="mt-8 grid grid-cols-4 gap-3 text-center">
                  {["A+", "O-", "B+", "AB+"].map((g) => (
                    <div key={g} className="rounded-2xl border border-[#DCE3EA] bg-[#F7F8FA] py-4">
                      <p className="text-lg font-extrabold text-[#8D263D]">{g}</p>
                      <p className="text-[0.65rem] font-bold uppercase tracking-wide text-[#46536A]">Donors needed</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 space-y-3">
                  {featured.slice(0, 2).map((r) => (
                    <div key={r._id} className="flex items-center justify-between rounded-2xl border border-[#DCE3EA] px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#172B45]">{r.recipientName}</p>
                        <p className="truncate text-xs text-[#46536A]">{r.recipientUpazila}, {r.recipientDistrict}</p>
                      </div>
                      <BloodBadge group={r.bloodGroup} />
                    </div>
                  ))}
                  {!featured.length && <p className="rounded-2xl border border-[#DCE3EA] bg-[#F7F8FA] px-4 py-3 text-sm text-[#46536A]">Pending requests will appear here as soon as they are posted.</p>}
                </div>
                <Link href="/donation-requests" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#8D263D] hover:underline">View all donation requests <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8" aria-label="Blood donation statistics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((s) => (
            <div key={s.label} className="surface rounded-3xl p-6">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#46536A]"><Droplets size={16} className="text-[#8D263D]" /> {s.label}</p>
              <p className="mt-2 text-3xl font-extrabold text-[#172B45]">{s.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-[#DCE3EA]">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <p className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Simple process</p>
          <h2 className="mt-3 text-center text-3xl font-extrabold text-[#172B45]">How RoktoSetu works</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ Icon, title, text }, i) => (
              <div key={title} className="surface rounded-3xl p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172B45] text-white"><Icon size={22} /></span>
                <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#D96C70]">Step {i + 1}</p>
                <h3 className="mt-1 text-xl font-extrabold text-[#172B45]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#354052]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured requests */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Urgent & pending</p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#172B45]">Featured donation requests</h2>
          </div>
          <Link href="/donation-requests" className="inline-flex items-center gap-2 font-bold text-[#8D263D] hover:underline">View all requests <ArrowRight size={16} /></Link>
        </div>
        {featured.length ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((r) => (
              <article key={r._id} className="surface rounded-3xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-extrabold text-[#172B45]">{r.recipientName}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-[#46536A]"><MapPin size={14} /> {r.recipientUpazila}, {r.recipientDistrict}</p>
                  </div>
                  <BloodBadge group={r.bloodGroup} />
                </div>
                <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#354052]">
                  <span className="inline-flex items-center gap-1.5"><Calendar size={14} /> {r.donationDate} · {r.donationTime}</span>
                </p>
                <p className="mt-1 truncate text-sm text-[#46536A]">{r.hospitalName}</p>
                <Link href={`/donation-requests/${r._id}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#172B45] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8D263D] transition">View Details <ArrowRight size={15} /></Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface mt-8 rounded-3xl px-6 py-12 text-center text-[#46536A]">No pending requests right now. Be the first to post one.</div>
        )}
      </section>

      {/* Why it matters + impact */}
      <section className="bg-[#172B45] text-white">
        <div className="texture-grid mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#D96C70]">Why blood donation matters</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight">Every unit counts. Every donor matters.</h2>
            <p className="mt-4 leading-relaxed text-[#DCE4EF]">Blood cannot be manufactured — it can only be given. One donation can help save up to three lives, supporting patients in surgery, cancer care, childbirth and emergency treatment. Regular donors keep hospitals ready for the moments that matter most.</p>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#D96C70]">Community impact</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight">A network built on generosity</h2>
            <p className="mt-4 leading-relaxed text-[#DCE4EF]">RoktoSetu volunteers coordinate requests, donors respond within hours, and community funding keeps support flowing where it is needed most — across districts and upazilas, powered by people.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={session?.user ? "/dashboard" : "/register"} className="rounded-full bg-[#8D263D] px-6 py-3 font-bold hover:bg-[#a8324c]">Become a Donor</Link>
              <Link href={session?.user ? "/dashboard/funding" : "/funding"} className="rounded-full bg-white px-6 py-3 font-bold text-[#172B45] hover:bg-slate-100">Support with Funding</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Get in touch</p>
        <h2 className="mt-3 text-center text-3xl font-extrabold text-[#172B45]">Contact RoktoSetu</h2>
        <form onSubmit={submitContact} className="surface mt-8 space-y-4 rounded-3xl p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Your name" className={inputCls} aria-label="Name" />
            <input required type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="Your email" className={inputCls} aria-label="Email" />
          </div>
          <textarea required rows={4} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} placeholder="How can we help?" className={inputCls} aria-label="Message" />
          <button disabled={sending} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-7 py-3 font-bold text-white hover:bg-[#172B45] disabled:opacity-50"><Send size={16} /> {sending ? "Sending…" : "Send Message"}</button>
        </form>
      </section>
    </div>
  );
}
