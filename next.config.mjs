/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/profile", destination: "/dashboard/profile", permanent: false },
      { source: "/tuitions", destination: "/donation-requests", permanent: false },
    ];
  },
};

export default nextConfig;
