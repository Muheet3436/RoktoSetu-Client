"use client";

import Link from "next/link";

export default function DashboardError({ error, reset }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#172B45]">Dashboard failed to load</h1>
      <p className="mt-3 text-[#46536A]">{error?.message || "Something went wrong while loading this dashboard."}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => reset()} className="rounded-full bg-[#8D263D] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#172B45]">Try again</button>
        <Link href="/" className="rounded-full border border-[#DCE3EA] px-6 py-2.5 text-sm font-bold text-[#172B45] hover:border-[#8D263D]">Back to Home</Link>
      </div>
    </div>
  );
}
