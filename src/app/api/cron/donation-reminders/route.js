// Vercel Cron target (see vercel.json: daily 02:00 UTC = 08:00 Asia/Dhaka).
// Proxies to the Express backend's secret-gated reminder endpoint so the
// cron secret never leaves serverless env vars. The backend decides
// eligibility/dedupe and performs the actual Resend send.
export async function GET() {
  const backend = (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  const secret = (process.env.CRON_SECRET || "").trim();
  if (!backend || !secret) {
    return Response.json({ success: false, message: "Reminder cron proxy is not configured." }, { status: 503 });
  }
  try {
    const res = await fetch(`${backend}/api/cron/donation-reminders`, {
      method: "GET",
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return Response.json(data, { status: res.status });
  } catch {
    return Response.json({ success: false, message: "Reminder endpoint unreachable." }, { status: 502 });
  }
}
