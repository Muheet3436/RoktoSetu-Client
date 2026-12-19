"use client";

import { Suspense } from "react";
import FundingContent from "@/components/FundingContent";

// Public funding experience (standalone layout with the public navbar).
export default function FundingPage() {
  return <Suspense fallback={<div className="py-24 text-center text-[#46536A]">Loading…</div>}><FundingContent /></Suspense>;
}
