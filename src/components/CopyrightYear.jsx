"use client";

import { useEffect, useState } from "react";

export default function CopyrightYear() {
  const [year, setYear] = useState(2026);
  // set the current year after mount (prerender-safe)
  useEffect(() => { setYear(new Date().getFullYear()); }, []);
  return <>{year}</>;
}
