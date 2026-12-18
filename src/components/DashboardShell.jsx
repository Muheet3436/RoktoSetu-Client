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

export default function DashboardShell({ title, children, user }) {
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
      {links.map(({ href, label, Icon }) => {
        const active = href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setMobileNav(false)} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${active ? "bg-[#8D263D] text-white shadow" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
            <Icon size={18} /> {label}
          </Link>
        );
      })}
    </nav>
  );

  if (!user) return <div className="flex items-center justify-center py-24 text-slate-500"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="surface sticky top-24 hidden h-fit rounded-3xl bg-[#172B45] p-4 lg:block">
          <div className="mb-4 px-2">
            <p className="truncate text-sm font-extrabold text-white">{user.name}</p>
            <p className="truncate text-xs capitalize text-slate-400">{role} · {user.email}</p>
            {user.status === "blocked" && <p className="mt-2 rounded-lg bg-red-500/20 px-2 py-1 text-xs font-bold text-red-300">Account blocked</p>}
          </div>
          {nav}
        </aside>
        <div className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#172B45] sm:text-3xl">{title}</h1>
            <button className="surface rounded-xl p-2.5 lg:hidden" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle dashboard menu">{mobileNav ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
          {mobileNav && <div className="mb-5 rounded-3xl bg-[#172B45] p-4 lg:hidden">{nav}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}
