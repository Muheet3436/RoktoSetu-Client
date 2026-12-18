"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { LayoutDashboard, User, ClipboardList, PlusCircle, Users, Droplets, HandCoins, Menu, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

// Auth + profile guard shared by all dashboard pages. Returns trusted DB profile.
export function useDashboardUser() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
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
  return { user, loading };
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
        { href: "/funding", label: "Funding", Icon: HandCoins },
        { href: "/dashboard/profile", label: "Profile", Icon: User },
      ]
    : role === "volunteer"
    ? [
        { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
        { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", Icon: Droplets },
        { href: "/funding", label: "Funding", Icon: HandCoins },
        { href: "/dashboard/profile", label: "Profile", Icon: User },
      ]
    : [
        { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
        { href: "/dashboard/my-donation-requests", label: "My Donation Requests", Icon: ClipboardList },
        { href: "/dashboard/create-donation-request", label: "Create Donation Request", Icon: PlusCircle },
        { href: "/dashboard/profile", label: "Profile", Icon: User },
      ];

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Dashboard navigation">
      <p className="px-3 pb-1.5 pt-1 text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-[#9FB0C6]">Menu</p>
      {links.map(({ href, label, Icon }) => {
        const active = href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setMobileNav(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${active ? "bg-[#8D263D] text-white shadow" : "text-[#E6EBF2] hover:bg-white/15 hover:text-white"}`}>
            <Icon size={18} className="shrink-0" /> {label}
          </Link>
        );
      })}
    </nav>
  );

  const identity = user && (
    <div className="mb-5 flex items-center gap-3 border-b border-white/15 px-2 pb-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8D263D] text-base font-extrabold text-white ring-2 ring-white/25">{(user.name || "U").charAt(0).toUpperCase()}</span>
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold text-white">{user.name}</p>
        <p className="truncate text-xs text-[#B9C6D8]">{user.email}</p>
        <span className="mt-1.5 inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-white ring-1 ring-white/25">{role}</span>
        {user.status === "blocked" && <span className="ml-1.5 inline-flex rounded-full bg-red-600 px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-white">Blocked</span>}
      </div>
    </div>
  );

  if (!user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="surface sticky top-24 hidden h-fit rounded-3xl bg-[#172B45] p-4 lg:block">
          {identity}
          {nav}
        </aside>
        <div className="min-w-0">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[1.7rem] font-extrabold leading-tight tracking-tight text-[#172B45] sm:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 max-w-xl text-[0.95rem] font-medium text-[#46536A]">{subtitle}</p>}
            </div>
            <button className="surface shrink-0 rounded-xl p-2.5 lg:hidden" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle dashboard menu">{mobileNav ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
          {mobileNav && <div className="mb-5 rounded-3xl bg-[#172B45] p-4 lg:hidden">{identity}{nav}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}
