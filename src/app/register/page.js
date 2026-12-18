"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Eye, EyeOff } from "lucide-react";
import { BloodDrop } from "@/components/Navbar";
import ImageUpload from "@/components/ImageUpload";
import LocationSelect from "@/components/LocationSelect";
import { BLOOD_GROUPS, inputCls, labelCls } from "@/lib/constants";
import { toast } from "sonner";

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
        <h2 className="text-4xl font-extrabold leading-tight">Be someone&apos;s reason to smile.</h2>
        <p className="mt-4 max-w-md text-slate-300">Register as a donor with your blood group and location. Hospitals and patients can then find you when it matters.</p>
        <div className="relative mt-10 grid grid-cols-3 gap-3">
          {BLOOD_GROUPS.slice(0, 3).map((g) => (
            <div key={g} className="rounded-2xl border border-white/15 bg-white/10 py-5 text-center">
              <p className="text-xl font-extrabold text-[#D96C70]">{g}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-300/80">All eight blood groups are welcome — every donor counts.</p>
      </div>
      <p className="relative px-10 pb-8 text-xs font-semibold text-slate-400">Admin & volunteer roles are assigned by the platform team.</p>
    </div>
  );
}

function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [image, setImage] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters long.");
    if (!/[A-Z]/.test(password)) return toast.error("Password must contain an uppercase letter.");
    if (!/[a-z]/.test(password)) return toast.error("Password must contain a lowercase letter.");
    if (password !== confirmPassword) return toast.error("Passwords do not match.");
    if (!bloodGroup) return toast.error("Please select your blood group.");
    if (!district || !upazila) return toast.error("Please select your district and upazila.");
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(), email: email.trim(), password,
        image: image || undefined, bloodGroup, district, upazila,
        callbackURL: "/dashboard",
      });
      if (error) return toast.error(error.message || "Registration failed.");
      const registeredEmail = email.trim();
      setName(""); setEmail(""); setPassword(""); setConfirmPassword("");
      toast.success("Account created as a donor. Please log in.");
      router.push(`/login?registered=true&email=${encodeURIComponent(registeredEmail)}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4.5rem)] w-full max-w-6xl lg:grid-cols-2">
      <AuthPanel />
      <div className="px-5 py-14 sm:px-10 lg:py-20">
        <div className="mx-auto w-full max-w-md">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#8D263D]">Create your account</p>
          <h1 className="mt-2 text-4xl font-extrabold text-[#172B45]">Join as a Donor</h1>
          <p className="mt-2 text-slate-500">Every account starts as a donor. Admin and volunteer roles are assigned manually.</p>
          <form onSubmit={handleRegister} className="mt-8 space-y-5">
            <div>
              <label className={labelCls} htmlFor="name">Full Name</label>
              <input id="name" name="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={inputCls} autoComplete="name" />
            </div>
            <div>
              <label className={labelCls} htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} autoComplete="email" />
            </div>
            <div>
              <label className={labelCls} htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters, with upper & lower case" className={`${inputCls} pr-12`} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 hover:text-[#172B45] transition">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="confirmPassword">Confirm Password</label>
              <input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat your password" className={inputCls} autoComplete="new-password" />
            </div>
            <div>
              <label className={labelCls} htmlFor="bloodGroup">Blood Group</label>
              <select id="bloodGroup" name="bloodGroup" required value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className={inputCls}>
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <LocationSelect district={district} upazila={upazila} onDistrict={setDistrict} onUpazila={setUpazila} />
            <ImageUpload value={image} onChange={setImage} label="Avatar (optional)" />
            <button disabled={loading} className="w-full rounded-full bg-[#8D263D] py-3.5 font-bold text-white shadow hover:bg-[#172B45] disabled:opacity-60 transition">{loading ? "Creating account…" : "Register as Donor"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">Already have an account? <Link href="/login" className="font-bold text-[#8D263D] hover:underline">Login</Link></p>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<div className="py-24 text-center text-slate-500">Loading…</div>}><RegisterForm /></Suspense>;
}
