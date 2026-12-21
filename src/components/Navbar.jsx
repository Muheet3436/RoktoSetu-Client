"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Menu, X, LogOut, LayoutDashboard, User, ChevronDown } from "lucide-react";
import { toast } from "sonner";

export function BloodDrop({ size = 22, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.7c3.1 4.2 6.5 8.1 6.5 12a6.5 6.5 0 1 1-13 0c0-3.9 3.4-7.8 6.5-12z" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="RoktoSetu home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B45] text-white shadow-sm">
        <BloodDrop size={20} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#D96C70] ring-2 ring-white" />
      </span>
      <span className="leading-none">
        <span className="block text-[1.3rem] font-extrabold tracking-tight text-[#172B45]">Rokto<span className="text-[#8D263D]">Setu</span></span>
        <span className="mt-0.5 block text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#46536A]">Connecting Lives</span>
      </span>
    </Link>
  );
}

// Public navbar is hidden on dashboard routes (Assignment 10 §4: dashboard
// layout uses the sidebar instead of a top navbar). Public pages unchanged.
export function DashboardAwareNavbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard")) return null;
  return <Navbar />;
}

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const [dropdown, setDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const user = session?.user;
  const headerRef = useRef(null);
  useEffect(() => { setMobileMenu(false); setDropdown(false); }, [pathname]);

  // Mobile menu: close on outside tap/click, on Escape, and when the viewport
  // grows to desktop width (where the inline menu is hidden by CSS anyway).
  useEffect(() => {
    if (!mobileMenu) return undefined;
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setMobileMenu(false);
    };
    const onKeyDown = (e) => { if (e.key === "Escape") setMobileMenu(false); };
    const media = window.matchMedia("(min-width: 1024px)");
    const onMedia = (e) => { if (e.matches) setMobileMenu(false); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    media.addEventListener?.("change", onMedia);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      media.removeEventListener?.("change", onMedia);
    };
  }, [mobileMenu]);

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          setDropdown(false);
          toast.success("Logged out successfully.");
          router.replace("/login");
          router.refresh();
        },
      },
    });
  };

  const links = [
    { name: "Home", href: "/" },
    { name: "Donation Requests", href: "/donation-requests" },
    { name: "Find Donors", href: "/search" },
    { name: "Funding", href: user ? "/dashboard/funding" : "/funding" },
  ];
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const linkCls = (href) =>
    `relative px-1 py-2 text-[0.95rem] font-semibold transition ${isActive(href) ? "text-[#8D263D]" : "text-[#22344C] hover:text-[#172B45]"} after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#8D263D] after:transition-all ${isActive(href) ? "after:w-full" : "after:w-0 hover:after:w-full"}`;

  return (
    <header ref={headerRef} className="sticky top-0 z-50 border-b border-[#DCE3EA] bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8" aria-label="Main navigation">
        <Logo />
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={linkCls(l.href)} aria-current={isActive(l.href) ? "page" : undefined}>{l.name}</Link>)}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-slate-200" />
          ) : user ? (
            <>
              <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-[#172B45] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8D263D] transition"><LayoutDashboard size={16} /> Dashboard</Link>
              <div className="relative">
                <button onClick={() => setDropdown(!dropdown)} className="flex items-center gap-2.5 rounded-full border border-[#DCE3EA] bg-white py-1.5 pl-1.5 pr-3 shadow-sm hover:shadow transition" aria-haspopup="menu" aria-expanded={dropdown}>
                  {user.image ? (
                    <Image src={user.image} alt={user.name || "User"} width={34} height={34} unoptimized className="h-8.5 w-8.5 rounded-full object-cover ring-2 ring-[#D96C70]/50" />
                  ) : (
                    <span className="flex h-8.5 w-8.5 items-center justify-center rounded-full bg-[#8D263D] text-sm font-extrabold text-white">{(user.name || "U").charAt(0).toUpperCase()}</span>
                  )}
                  <ChevronDown size={15} className="text-[#46536A]" />
                </button>
                {dropdown && (
                  <div className="surface absolute right-0 z-50 mt-2 w-56 rounded-2xl p-2 shadow-xl" role="menu">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-extrabold text-[#172B45]">{user.name}</p>
                      <p className="truncate text-xs capitalize text-[#46536A]">{user.role} · {user.email}</p>
                    </div>
                    <Link href="/dashboard/profile" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]" onClick={() => setDropdown(false)}><User size={16} /> Profile</Link>
                    <Link href="/dashboard" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]" onClick={() => setDropdown(false)}><LayoutDashboard size={16} /> Dashboard</Link>
                    <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#8D263D] hover:bg-red-50"><LogOut size={16} /> Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 py-2 text-[0.95rem] font-semibold text-[#172B45] hover:text-[#8D263D]">Login</Link>
              <Link href="/register" className="rounded-full bg-[#8D263D] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#172B45] transition">Register</Link>
            </>
          )}
        </div>
        <button type="button" className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#DCE3EA] p-2.5 lg:hidden" onClick={() => setMobileMenu((v) => !v)} aria-label="Toggle menu" aria-expanded={mobileMenu} aria-controls="mobile-nav-menu">{mobileMenu ? <X size={20} /> : <Menu size={20} />}</button>
      </nav>
      {mobileMenu && (
        <div id="mobile-nav-menu" className="border-t border-[#DCE3EA] bg-white px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            <Link href="/" className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Home</Link>
            <Link href="/donation-requests" className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Donation Requests</Link>
            <Link href="/search" className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Find Donors</Link>
            <Link href={user ? "/dashboard/funding" : "/funding"} className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Funding</Link>
            {user ? (
              <>
                <Link href="/dashboard" className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Dashboard</Link>
                <Link href="/dashboard/profile" className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Profile</Link>
                <button onClick={handleLogout} className="rounded-xl px-3 py-3 text-left font-semibold text-[#8D263D] hover:bg-red-50">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-xl px-3 py-3 font-semibold hover:bg-[#F1E8EB] hover:text-[#8D263D]">Login</Link>
                <Link href="/register" className="mt-2 rounded-full bg-[#8D263D] px-5 py-3 text-center font-bold text-white">Join as a Donor</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
