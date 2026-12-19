"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { LayoutDashboard, User, ClipboardList, PlusCircle, Users, Droplets, HandCoins, Menu, X, Loader2, LifeBuoy, Mail, Ban } from "lucide-react";
import { toast } from "sonner";

// Auth + profile guard shared by all dashboard pages. Returns trusted DB profile.
export function useDashboardUser() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    try {
      const data = await apiFetch("/api/me", { auth: true });
      setUser(data.user);
      return data.user;
    } catch (e) {
      toast.error(e.message || "Could not refresh your profile.");
      return null;
    }
  };
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login"); return; }
    (async () => {
      try {
        const data = await apiFetch("/api/me", { auth: true });
        setUser(data.user);
      } catch (e) { toast.error(e.message || "Could not load your profile."); router.replace("/login"); }
      finally { setLoading(false); }
    })();
  }, [isPending, session?.user, router]);
  return { user, loading, refresh };
}

export default function DashboardShell({ title, subtitle, children, user }) {
  const pathname = usePathname();
  const [mobileNav, setMobileNav] = useState(false);
  const role = user?.role || "donor";

  const links = role === "admin"
    ? [
        { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
        { href: "/dashboard/all-users", label: "All Users", Icon: Users },
        { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", Icon: Droplets },
        { href: "/dashboard/funding", label: "Funding", Icon: HandCoins },
        { href: "/dashboard/profile", label: "Profile", Icon: User },
      ]
    : role === "volunteer"
    ? [
        { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
        { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", Icon: Droplets },
        { href: "/dashboard/funding", label: "Funding", Icon: HandCoins },
        { href: "/dashboard/profile", label: "Profile", Icon: User },
      ]
    : [
        { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
        { href: "/dashboard/my-donation-requests", label: "My Donation Requests", Icon: ClipboardList },
        { href: "/dashboard/create-donation-request", label: "Create Donation Request", Icon: PlusCircle },
        { href: "/dashboard/funding", label: "Funding", Icon: HandCoins },
        { href: "/dashboard/profile", label: "Profile", Icon: User },
      ];

  // White sidebar palette (spec): inactive text #26364A / icons #475569 at full
  // opacity, active burgundy #8D263D with white text/icons, hover #F1E8EB/#8D263D.
  // NOTE: never combine the custom `.surface` class with a bg-* utility here —
  // `.surface` is unlayered CSS and silently overrides Tailwind backgrounds,
  // which previously rendered a white sidebar behind near-white labels.
  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Dashboard navigation">
      <p className="px-3 pb-1.5 pt-1 text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-[#475569]">Menu</p>
      {links.map(({ href, label, Icon }) => {
        const active = href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileNav(false)}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold leading-snug transition ${active ? "bg-[#8D263D] text-white shadow" : "text-[#26364A] hover:bg-[#F1E8EB] hover:text-[#8D263D]"}`}
          >
            <Icon size={18} className={`shrink-0 ${active ? "text-white" : "text-[#475569] group-hover:text-[#8D263D]"}`} aria-hidden="true" />
            <span className="min-w-0 break-words">{label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const identity = user && (
    <div className="mb-5 flex items-center gap-3 border-b border-[#DCE3EA] px-2 pb-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8D263D] text-base font-extrabold text-white">{(user.name || "U").charAt(0).toUpperCase()}</span>
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold text-[#172B45]">{user.name}</p>
        <p className="truncate text-xs text-[#596579]">{user.email}</p>
        <span className="mt-1.5 inline-flex rounded-full bg-[#F1E8EB] px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-[#8D263D]">{role}</span>
        {user.status === "blocked" && <span className="ml-1.5 inline-flex rounded-full bg-red-600 px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-white">Blocked</span>}
      </div>
    </div>
  );

  const supportCard = (
    <div className="mt-5 rounded-2xl bg-[#F1E8EB] p-4">
      <p className="flex items-center gap-2 text-sm font-extrabold text-[#172B45]"><LifeBuoy size={17} className="text-[#8D263D]" aria-hidden="true" /> Need support?</p>
      <p className="mt-1.5 text-[0.83rem] leading-relaxed text-[#354052]">Questions about a request, donation or your account? Our team is happy to help.</p>
      <Link href="/about#contact" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8D263D] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#172B45]">Contact Support</Link>
      <a href="mailto:muheet3436@gmail.com" className="mt-2.5 flex items-center justify-center gap-1.5 break-all text-center text-xs font-bold text-[#8D263D] hover:underline"><Mail size={13} aria-hidden="true" /> muheet3436@gmail.com</a>
    </div>
  );

  if (!user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="sticky top-24 hidden max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-3xl border border-[#DCE3EA] bg-white p-4 shadow-sm lg:block">
          {identity}
          {nav}
          {supportCard}
        </aside>
        <div className="min-w-0">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[1.7rem] font-extrabold leading-tight tracking-tight text-[#172B45] sm:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 max-w-xl text-[0.95rem] font-medium text-[#46536A]">{subtitle}</p>}
            </div>
            <button className="surface shrink-0 rounded-xl p-2.5 lg:hidden" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle dashboard menu">{mobileNav ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
          {mobileNav && <div className="mb-5 max-h-[70vh] overflow-y-auto rounded-3xl border border-[#DCE3EA] bg-white p-4 shadow-sm lg:hidden">{identity}{nav}{supportCard}</div>}
          {user.status === "blocked" ? (
            <div className="surface rounded-3xl px-6 py-12 text-center sm:py-16" role="alert">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-700 ring-1 ring-red-200"><Ban size={28} /></span>
              <h2 className="mt-5 text-xl font-extrabold text-[#172B45]">Your account is blocked</h2>
              <p className="mx-auto mt-2 max-w-md text-[0.95rem] leading-relaxed text-[#354052]">Blocked accounts cannot create donation requests, update profiles, accept donations, fund, or use the assistant. Please contact an administrator to restore access.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/donation-requests" className="rounded-full bg-[#172B45] px-6 py-3 text-sm font-bold text-white hover:bg-[#8D263D] transition">Browse Pending Requests</Link>
                <a href="mailto:muheet3436@gmail.com" className="rounded-full border border-[#DCE3EA] bg-white px-6 py-3 text-sm font-bold text-[#172B45] hover:border-[#8D263D] transition">Contact Admin</a>
              </div>
            </div>
          ) : children}
        </div>
      </div>
    </div>
  );
}
