"use client";

import { Suspense } from "react";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import FundingContent from "@/components/FundingContent";
import { Loader2 } from "lucide-react";

// In-dashboard funding: same verified Stripe flow and DB records as the public
// /funding page, rendered inside the dashboard shell so the sidebar (with
// Funding highlighted) and top navbar stay visible for every role.
export default function DashboardFundingPage() {
  const { user, loading } = useDashboardUser();

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  return (
    <DashboardShell title="Funding" subtitle="Verified community contributions." user={user}>
      <Suspense fallback={<div className="py-16 text-center text-[#46536A]">Loading funding…</div>}>
        <FundingContent embedded />
      </Suspense>
    </DashboardShell>
  );
}
