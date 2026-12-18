import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/Navbar";
import CopyrightYear from "@/components/CopyrightYear";

export default function Footer() {
  return (
    <footer className="bg-[#172B45] text-slate-200">
      <div className="texture-grid">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
          <div>
            <div className="[&_span]:text-white"><span className="[&_a]:text-white"><Logo /></span></div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-300/85">
              Connecting Lives. Inspiring Hope. RoktoSetu connects blood donors with patients and hospitals across Bangladesh.
            </p>
            <p className="mt-6 flex items-center gap-2 text-sm text-slate-300/75"><MapPin size={15} className="text-[#D96C70]" /> Dhaka, Bangladesh</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-300/75"><Mail size={15} className="text-[#D96C70]" /> support@rokto-setu.org</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-300/75"><Phone size={15} className="text-[#D96C70]" /> +880 1700-000000</p>
          </div>
          <nav aria-label="Explore">
            <h3 className="text-lg font-semibold text-white">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-300/85">
              <li><Link href="/" className="hover:text-[#D96C70]">Home</Link></li>
              <li><Link href="/donation-requests" className="hover:text-[#D96C70]">Donation Requests</Link></li>
              <li><Link href="/search" className="hover:text-[#D96C70]">Find Donors</Link></li>
              <li><Link href="/funding" className="hover:text-[#D96C70]">Funding</Link></li>
            </ul>
          </nav>
          <nav aria-label="Account">
            <h3 className="text-lg font-semibold text-white">Account</h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-300/85">
              <li><Link href="/register" className="hover:text-[#D96C70]">Join as a Donor</Link></li>
              <li><Link href="/login" className="hover:text-[#D96C70]">Login</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#D96C70]">Dashboard</Link></li>
              <li><Link href="/dashboard/create-donation-request" className="hover:text-[#D96C70]">Create Donation Request</Link></li>
            </ul>
          </nav>
          <div>
            <h3 className="text-lg font-semibold text-white">Why donate?</h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-300/85">
              One unit of blood can help save up to three lives. Every donation at an approved facility counts.
            </p>
            <Link href="/register" className="mt-5 inline-flex rounded-full bg-[#8D263D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D96C70] transition">Become a Donor</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-center text-xs text-slate-400 sm:flex-row sm:text-left lg:px-8">
          <p>© <CopyrightYear /> RoktoSetu. All rights reserved.</p>
          <p>Connecting Lives. Inspiring Hope.</p>
        </div>
      </div>
    </footer>
  );
}
