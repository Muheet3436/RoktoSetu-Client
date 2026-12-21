
"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Normalize: strip trailing slashes and any accidental /api/auth suffix
// (BA client appends /api/auth itself; a suffix here duplicates the prefix).
// Default: same-origin (window.location.origin). BetterAuth is hosted by this
// same Next.js app, so same-origin works for localhost AND for public tunnel
// URLs (e.g. Cloudflare) with no hardcoded host. Set
// NEXT_PUBLIC_BETTER_AUTH_URL only when auth is served from another origin.
const AUTH_BASE_URL = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"))
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api\/auth$/, "");

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,

  plugins: [jwtClient()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

export async function getJWTToken() {
  const { data, error } = await authClient.token();

  if (error) {
    // Logout race: a page fetch that started before sign-out now hits the
    // token endpoint with no session and gets BA's bare "Unauthorized".
    // That is not a user-facing failure — surface it as a silent abort
    // (callers that guard on AbortError skip their error toast). Genuine
    // failures while still signed in keep their real message.
    const { data: session } = await authClient.getSession().catch(() => ({ data: null }));
    if (!session?.user) {
      const aborted = new Error("");
      aborted.name = "AbortError";
      throw aborted;
    }
    throw new Error(
      error.message || "Failed to generate JWT token."
    );
  }

  if (!data?.token) {
    throw new Error("JWT token was not generated.");
  }

  return data.token;
}
