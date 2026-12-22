"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Eye, EyeOff } from "lucide-react";
import { BloodDrop } from "@/components/Navbar";
import { toast } from "sonner";

const inputCls = "w-full rounded-xl border border-[#DCE3EA] bg-white px-4 py-3.5 text-[0.95rem] font-medium text-[#202938] outline-none focus:border-[#8D263D] transition";

function AuthPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-[#172B45] text-white lg:flex lg:flex-col">
      <div className="texture-grid absolute inset-0" aria-hidden="true" />
      <div className="relative p-10">
        <span className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8D263D] text-white"><BloodDrop size={20} /></span>
          <span className="text-xl font-extrabold tracking-tight">Rokto<span className="text-[#D96C70]">Setu</span></span>
        </span>
      </div>
      <div className="relative flex-1 px-10 pb-10">
        <h2 className="text-4xl font-extrabold leading-tight text-white">Connecting Lives. Inspiring Hope.</h2>
        <p className="mt-4 max-w-md text-[#DCE4EF]">Log in to manage donation requests, find donors near you, and support the community.</p>
        <div className="relative mt-10 overflow-hidden rounded-[1.6rem] border border-white/15 bg-white/10 p-6">
          <p className="text-5xl font-extrabold text-[#D96C70]">3 lives</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-200">One unit of blood can help save up to three lives. Your next donation could be someone&apos;s second chance.</p>
        </div>
      </div>
      <p className="relative px-10 pb-8 text-xs font-semibold text-[#C9D4E2]">RoktoSetu · Blood Donation Management Platform</p>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // The app never stores passwords (no localStorage/sessionStorage/defaults;
  // fields always initialize empty). Values reappearing after Back/logout
  // come from the browser's bfcache form restore + password-manager autofill,
  // not app state. When the page is restored from bfcache, clear the
  // password (and reset email to the URL-provided prefill, if any) so stale
  // credentials are never presented as current.
  useEffect(() => {
    // Clear on every show (initial load, bfcache restore, Back/Forward):
    // password always ends empty; email resets to the URL-provided prefill
    // (register redirect) or empty (e.g. arriving via logout). The delayed
    // sweep runs after the browser's own form-history restore, which can
    // otherwise refill the DOM after hydration. Password-manager autofill
    // on later user interaction is unaffected.
    const clearCreds = () => {
      setPassword("");
      setShowPassword(false);
      setEmail(searchParams.get("email") || "");
    };
    clearCreds();
    const t = setTimeout(clearCreds, 50);
    window.addEventListener("pageshow", clearCreds);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pageshow", clearCreds);
    };
  }, [searchParams]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) return toast.error(error.message || "Login failed. Check your email and password.");
      toast.success("Welcome back to RoktoSetu.");
      router.push(searchParams.get("redirect") || "/dashboard");
      router.refresh();
    } catch (err) {
      // Surface the real failure (e.g. network reachability) instead of masking
      // it — never log credentials, only the error message.
      console.error("Login request failed:", err?.message || err);
      toast.error(err?.message || "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4.5rem)] w-full max-w-6xl lg:grid-cols-2">
      <AuthPanel />
      <div className="px-5 py-14 sm:px-10 lg:py-20">
        <div className="mx-auto w-full max-w-md">
          {searchParams.get("registered") && <p className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800">Account created successfully. Please log in.</p>}
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#8D263D]">Welcome back</p>
          <h1 className="mt-2 text-4xl font-extrabold text-[#172B45]">Login to RoktoSetu</h1>
          <p className="mt-2 text-[#46536A]">Use your registered email and password.</p>
          <form onSubmit={handleLogin} method="post" className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-[#172B45]" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} autoComplete="email" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-[#172B45]" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className={`${inputCls} pr-12`} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#46536A] hover:text-[#172B45] transition">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>
            <button disabled={loading} className="w-full rounded-full bg-[#8D263D] py-3.5 font-bold text-white shadow hover:bg-[#172B45] disabled:opacity-60 transition">{loading ? "Logging in…" : "Login"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-[#354052]">New to RoktoSetu? <Link href="/register" className="font-bold text-[#8D263D] hover:underline">Create an account</Link></p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="py-24 text-center text-[#46536A]">Loading…</div>}><LoginForm /></Suspense>;
}
