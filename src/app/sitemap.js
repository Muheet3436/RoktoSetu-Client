export default function sitemap() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const paths = ["", "/donation-requests", "/search", "/funding", "/login", "/register"];
  return paths.map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: p === "" ? "daily" : "weekly", priority: p === "" ? 1 : 0.7 }));
}
