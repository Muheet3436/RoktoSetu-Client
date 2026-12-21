
import { getAuthHandler, invalidateAuthState } from "@/lib/auth";

// Per-request handler: health-checks (and if needed rebuilds) the Mongo
// client + auth instance before dispatch, so a warm serverless instance
// whose topology was closed never serves auth traffic on a dead client.
async function dispatch(method, req) {
  const retryReq = method === "POST" ? req.clone() : null;
  try {
    const handler = await getAuthHandler();
    return await handler[method](req);
  } catch (error) {
    if (!/Topology is closed/i.test(String(error?.message || "")) || !retryReq) throw error;
    await invalidateAuthState();
    const handler = await getAuthHandler();
    return handler[method](retryReq);
  }
}

// Defense in depth: the public BetterAuth update-user endpoint must never
// change role/plan. Strip those fields before BetterAuth sees the request;
// role/plan only change via trusted Express code or backend scripts.
async function sanitizeUpdateUser(req) {
  try {
    const url = new URL(req.url);
    if (!url.pathname.endsWith("/update-user") || req.method !== "POST") return req;
    const body = await req.clone().json().catch(() => null);
    if (!body || typeof body !== "object" || (!("role" in body) && !("plan" in body))) return req;
    delete body.role;
    delete body.plan;
    const headers = new Headers(req.headers);
    headers.delete("content-length");
    return new Request(req.url, { method: "POST", headers, body: JSON.stringify(body) });
  } catch {
    return req;
  }
}

export async function POST(req) {
  return dispatch("POST", await sanitizeUpdateUser(req));
}

export async function GET(req) {
  return dispatch("GET", req);
}
