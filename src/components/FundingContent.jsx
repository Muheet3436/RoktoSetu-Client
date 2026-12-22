"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch, formatDate } from "@/lib/api";
import { Loader2, HandCoins, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const inputCls = "w-full rounded-xl border border-[#DCE3EA] bg-white px-4 py-3 text-[0.95rem] font-medium text-[#202938] outline-none focus:border-[#8D263D]";

// Shared funding UI used by the public /funding page and the in-dashboard
// /dashboard/funding page (rendered inside DashboardShell). Same live Stripe
// flow and DB-backed records in both; `embedded` removes the page header/main
// wrapper when used inside the dashboard layout.
export default function FundingContent({ embedded = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({ usd: 0, bdt: 0 });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [amount, setAmount] = useState("500");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/api/funding?page=${page}&limit=10`);
      setRows(data.contributions || []); setTotals(data.totals || { usd: data.totalFunding || 0, bdt: 0 }); setPages(data.pages || 1);
    } catch (e) { toast.error(e.message || "Failed to load funding records."); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  // After Stripe redirect: verify server-side (idempotent) before showing success.
  useEffect(() => {
    const status = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");
    if (status === "cancelled") { toast.error("Payment was cancelled."); router.replace(pathname); return; }
    if (status === "success" && sessionId && !verifying) {
      if (!session?.user) return; // wait until session loads, then verify
      setVerifying(true);
      (async () => {
        try {
          await apiFetch("/api/funding/verify-session", { auth: true, method: "POST", body: { sessionId } });
          toast.success("Thank you! Your contribution was recorded successfully.");
          load();
        } catch (e) { toast.error(e.message || "Payment verification failed."); }
        finally { setVerifying(false); router.replace(pathname); }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, session?.user]);

  async function handleGiveFund(e) {
    e.preventDefault();
    if (!session?.user) { router.push(`/login?redirect=${encodeURIComponent(pathname)}`); return; }
    const value = Number(amount);
    if (!Number.isInteger(value) || value < 1 || value > 10000) return toast.error("Enter a whole amount between 1 and 10000 BDT.");
    setPaying(true);
    try {
      const data = await apiFetch("/api/funding/create-checkout-session", {
        auth: true, method: "POST",
        body: { amount: value, returnTo: pathname === "/dashboard/funding" ? "/dashboard/funding" : "/funding" },
      });
      if (data.url) window.location.href = data.url;
      else toast.error("Checkout did not return a payment URL.");
    } catch (err) { toast.error(err.message || "Failed to start payment."); }
    finally { setPaying(false); }
  }

  if (isPending) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;

  const body = (
    <>
      {!embedded && (
        <>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">Community funding</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#172B45] sm:text-4xl">Funding</h1>
          <p className="mt-2 max-w-2xl text-[#354052]">Every successful contribution is listed below and counted in the total. Payments are processed securely and verified on the server.</p>
        </>
      )}

      <div className={`grid gap-5 ${embedded ? "" : "mt-8"} lg:grid-cols-[1fr_360px]`}>
        <div className="min-w-0">
          <div className="surface rounded-3xl p-6">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#46536A]"><HandCoins size={16} className="text-[#8D263D]" /> Total funding received</p>
            <p className="mt-2 text-4xl font-extrabold text-[#172B45]">{totals.bdt > 0 ? `৳${Number(totals.bdt).toLocaleString()}` : `$${Number(totals.usd).toLocaleString()}`}</p>
            {totals.bdt > 0 && totals.usd > 0 && (
              <p className="mt-1 text-xs font-semibold text-[#46536A]">and ${Number(totals.usd).toLocaleString()} received previously in USD</p>
            )}
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#46536A]"><ShieldCheck size={13} className="text-[#39836A]" /> Only verified, successful payments are recorded.</p>
          </div>
          <div className="surface mt-5 overflow-x-auto rounded-3xl">
            <table className="w-full min-w-130 border-separate border-spacing-0 text-left text-sm">
              <thead><tr className="bg-[#172B45] text-white">
                <th className="px-4 py-3.5 font-bold">Contributor Name</th><th className="px-4 py-3.5 font-bold">Amount</th><th className="px-4 py-3.5 font-bold">Funding Date</th>
              </tr></thead>
              <tbody>
                {loading ? <tr><td colSpan={3} className="px-4 py-10 text-center text-[#46536A]">Loading contributions…</td></tr>
                : rows.length ? rows.map((r) => (
                  <tr key={r._id} className="border-t border-[#DCE3EA] hover:bg-[#F7F8FA]">
                    <td className="px-4 py-3.5 font-bold text-[#172B45]">{r.contributorName}</td>
                    <td className="px-4 py-3.5 font-semibold">{String(r.currency || "usd").toLowerCase() === "bdt" ? `৳${Number(r.amount).toLocaleString()}` : `$${Number(r.amount).toLocaleString()}`}</td>
                    <td className="px-4 py-3.5">{formatDate(r.fundedAt || r.createdAt)}</td>
                  </tr>
                )) : <tr><td colSpan={3} className="px-4 py-10 text-center text-[#46536A]">No contributions yet. Be the first to give.</td></tr>}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="surface rounded-xl p-2.5 disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={18} /></button>
              <span className="text-sm font-bold text-[#172B45]">Page {page} of {pages}</span>
              <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="surface rounded-xl p-2.5 disabled:opacity-40" aria-label="Next page"><ChevronRight size={18} /></button>
            </div>
          )}
        </div>

        <form onSubmit={handleGiveFund} className="surface h-fit rounded-3xl p-6">
          <h2 className="text-xl font-extrabold text-[#172B45]">Give Fund</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#354052]">Support RoktoSetu&apos;s mission with a secure one-time contribution via Stripe.</p>
          <label className="mb-1.5 mt-5 block text-sm font-bold text-[#172B45]" htmlFor="amount">Amount (BDT)</label>
          <input id="amount" type="number" min="1" max="10000" step="1" required value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
          <div className="mt-3 flex flex-wrap gap-2">
            {[100, 200, 500, 1000].map((v) => (
              <button type="button" key={v} onClick={() => setAmount(String(v))} className={`rounded-full border px-3.5 py-1.5 text-sm font-bold ${Number(amount) === v ? "border-[#8D263D] bg-[#8D263D] text-white" : "border-[#DCE3EA] hover:border-[#8D263D]"}`}>৳{v}</button>
            ))}
          </div>
          <button disabled={paying || verifying} className="mt-6 w-full rounded-full bg-[#8D263D] py-3.5 font-bold text-white hover:bg-[#172B45] disabled:opacity-60">
            {verifying ? "Verifying payment…" : paying ? "Starting payment…" : "Give Fund"}
          </button>
          <p className="mt-3 text-center text-xs text-[#46536A]">Test mode when Stripe test keys are configured. No payment is recorded until verified.</p>
        </form>
      </div>
    </>
  );

  return embedded ? <div>{body}</div> : <main className="mx-auto max-w-6xl px-5 py-12 lg:px-8">{body}</main>;
}
