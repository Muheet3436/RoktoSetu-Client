import Link from "next/link";
import { Mail, MessageCircle, MessageSquare, MapPin, Phone } from "lucide-react";
import { Logo, BloodDrop } from "@/components/Navbar";
import CopyrightYear from "@/components/CopyrightYear";

// Social profiles recovered from the original Assignment 9 (MentorLagbe) footer.
const strokeProps = { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
export function FacebookIcon() {
  return <svg {...strokeProps} aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>;
}
export function InstagramIcon() {
  return <svg {...strokeProps} aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>;
}

const SOCIALS = [
  { label: "Facebook — @abdulal.muheet", href: "https://www.facebook.com/abdulal.muheet", Icon: FacebookIcon },
  { label: "Instagram — @al_muheet_", href: "https://www.instagram.com/al_muheet_/", Icon: InstagramIcon },
  { label: "WhatsApp — 01629994843", href: "https://wa.me/8801629994843", Icon: MessageCircle },
  { label: "Discord — Abdul Al Muheet", href: "https://discord.com/users/1544770275147645109", Icon: MessageSquare },
];

const linkCls = "text-[0.95rem] font-medium text-[#DCE4EF] hover:text-white hover:underline underline-offset-4 transition";

export default function Footer() {
  return (
    <footer className="bg-[#172B45] text-[#DCE4EF]">
      <div className="texture-grid">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:px-8">
          {/* Column 1: Brand */}
          <div>
            <div className="[&_span]:text-white"><Logo /></div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#DCE4EF]">
              RoktoSetu is a healthcare platform connecting blood donors, patients, hospitals and volunteers across Bangladesh — quickly, securely and compassionately.
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-white"><BloodDrop size={14} className="text-[#D96C70]" /> Connecting Lives. Inspiring Hope.</p>
          </div>

          {/* Column 2: Quick Links */}
          <nav aria-label="Quick links">
            <h3 className="text-base font-extrabold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="mt-5 space-y-3">
              <li><Link href="/" className={linkCls}>Home</Link></li>
              <li><Link href="/donation-requests" className={linkCls}>Donation Requests</Link></li>
              <li><Link href="/search" className={linkCls}>Find Donors</Link></li>
              <li><Link href="/about" className={linkCls}>About Us</Link></li>
              <li><Link href="/about#contact" className={linkCls}>Contact Us</Link></li>
            </ul>
          </nav>

          {/* Column 3: Account */}
          <nav aria-label="Account">
            <h3 className="text-base font-extrabold uppercase tracking-wider text-white">Account</h3>
            <ul className="mt-5 space-y-3">
              <li><Link href="/login" className={linkCls}>Login</Link></li>
              <li><Link href="/register" className={linkCls}>Register</Link></li>
              <li><Link href="/dashboard" className={linkCls}>Dashboard</Link></li>
              <li><Link href="/dashboard/create-donation-request" className={linkCls}>Create Donation Request</Link></li>
            </ul>
          </nav>

          {/* Column 4: Contact & social media */}
          <div>
            <h3 className="text-base font-extrabold uppercase tracking-wider text-white">Contact &amp; Social Media</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-[#D96C70]" aria-hidden="true" />
                <a href="mailto:muheet3436@gmail.com" className="font-semibold text-white hover:underline" aria-label="Email: muheet3436@gmail.com">muheet3436@gmail.com</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-[#D96C70]" aria-hidden="true" />
                <a href="https://wa.me/8801629994843" target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:underline" aria-label="WhatsApp: 01629994843">01629994843 (WhatsApp)</a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin size={16} className="shrink-0 text-[#D96C70]" aria-hidden="true" />
                <span className="font-medium text-[#DCE4EF]">Dhaka, Bangladesh</span>
              </li>
            </ul>
            <div className="mt-6 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 transition hover:-translate-y-0.5 hover:bg-[#8D263D] focus-visible:outline-2 focus-visible:outline-white"
                >
                  <Icon />
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#B9C6D8]">Follow us on Facebook and Instagram, or reach us on WhatsApp and Discord.</p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-center text-sm sm:flex-row sm:text-left lg:px-8">
          <p className="font-medium text-[#DCE4EF]">© <CopyrightYear /> RoktoSetu. All rights reserved. Designed &amp; built by <a href="mailto:muheet3436@gmail.com" className="font-bold text-white hover:underline">Abdul Al Muheet</a></p>
          <nav aria-label="Legal" className="flex items-center gap-6">
            <Link href="/privacy-policy" className="font-semibold text-[#DCE4EF] hover:text-white hover:underline underline-offset-4">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="font-semibold text-[#DCE4EF] hover:text-white hover:underline underline-offset-4">Terms &amp; Conditions</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
