"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { BloodDrop } from "@/components/Navbar";
import { ShieldCheck, Search, HeartHandshake, Send } from "lucide-react";
import { toast } from "sonner";

const inputCls = "w-full rounded-xl border border-[#DCE3EA] bg-white px-4 py-3 text-[0.95rem] font-medium text-[#202938] outline-none focus:border-[#8D263D]";

const VALUES = [
  { Icon: Search, title: "Fast discovery", text: "Find active donors by blood group, district and upazila — in seconds, not hours." },
  { Icon: ShieldCheck, title: "Secure & verified", text: "Role-based access, JWT-protected APIs and ownership checks keep every request trustworthy." },
  { Icon: HeartHandshake, title: "Community powered", text: "Donors, volunteers, hospitals and contributors working together to save lives." },
];

export default function AboutPage() {
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  async function submitContact(e) {
    e.preventDefault();
    setSending(true);
    try {
      const data = await apiFetch("/api/contact", { method: "POST", body: contact });
      toast.success(data.message || "Message sent successfully.");
      setContact({ name: "", email: "", message: "" });
    } catch (err) { toast.error(err.message || "Failed to send message."); }
    finally { setSending(false); }
  }

  return (
    <main>
      <section className="relative overflow-hidden bg-[#172B45] text-white">
        <div className="texture-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#F2A9AD]"><BloodDrop size={13} /> About RoktoSetu</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">Connecting Lives. Inspiring Hope.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#E6EBF2]">
            RoktoSetu is a blood donation management platform built for Bangladesh. It connects patients and hospitals with verified donors, coordinates volunteers, and channels community funding — so the right blood group finds the right patient in time.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="rounded-full bg-[#8D263D] px-7 py-3.5 font-bold text-white hover:bg-[#a8324c] transition">Join as a Donor</Link>
            <Link href="/donation-requests" className="rounded-full bg-white px-7 py-3.5 font-bold text-[#172B45] hover:bg-slate-100 transition">View Donation Requests</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {VALUES.map(({ Icon, title, text }) => (
            <div key={title} className="surface rounded-3xl p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172B45] text-white"><Icon size={22} /></span>
              <h2 className="mt-4 text-xl font-extrabold text-[#172B45]">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#354052]">{text}</p>
            </div>
          ))}
        </div>

        <div className="surface mt-8 rounded-3xl p-7 sm:p-10">
          <h2 className="text-2xl font-extrabold text-[#172B45]">Our mission</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-[#354052]">
            Every day, hospitals across Bangladesh face shortages of safe blood. A single donation can help save up to three lives, yet finding a compatible donor still depends on phone calls and personal networks. RoktoSetu turns that uncertainty into a reliable, searchable community platform — with verified accounts, transparent requests, volunteer coordination and secure community funding.
          </p>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-3xl scroll-mt-24 px-5 pb-20 lg:px-8">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Contact us</p>
        <h2 className="mt-3 text-center text-3xl font-extrabold text-[#172B45]">Get in touch</h2>
        <p className="mt-2 text-center text-[#354052]">Questions, partnerships or support — send us a message and we will reply soon.</p>
        <form onSubmit={submitContact} className="surface mt-8 space-y-4 rounded-3xl p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Your name" className={inputCls} aria-label="Name" />
            <input required type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="Your email" className={inputCls} aria-label="Email" />
          </div>
          <textarea required rows={5} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} placeholder="How can we help?" className={inputCls} aria-label="Message" />
          <button disabled={sending} className="inline-flex items-center gap-2 rounded-full bg-[#8D263D] px-7 py-3 font-bold text-white hover:bg-[#172B45] disabled:opacity-60"><Send size={16} /> {sending ? "Sending…" : "Send Message"}</button>
        </form>
      </section>
    </main>
  );
}
