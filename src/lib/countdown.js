"use client";

import { useEffect, useState } from "react";

// Donation date+time are stored as wall-clock strings in Asia/Dhaka
// (UTC+06:00, no DST), so the target instant is computed from the date/time
// fields directly — independent of the viewer's local timezone. The result
// is identical after refresh/navigation/logout because it is derived purely
// from the persisted donationDate/donationTime values.
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export function donationTargetMs(dateStr, timeStr) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  const t = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(timeStr || ""));
  if (!d || !t) return null;
  const utcAsIfDhaka = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2], 0);
  return utcAsIfDhaka - DHAKA_OFFSET_MS;
}

export function countdownParts(targetMs, nowMs) {
  const diff = targetMs - nowMs;
  if (diff < 0) return { state: "passed", days: 0, hours: 0, minutes: 0, seconds: 0 };
  if (diff === 0) return { state: "reached", days: 0, hours: 0, minutes: 0, seconds: 0 };
  const totalSeconds = Math.floor(diff / 1000);
  return {
    state: "upcoming",
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

// Ticking "now" (updates every second). The countdown never changes the
// donation status — Mark as Done / Cancel remain manual donor actions.
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}
