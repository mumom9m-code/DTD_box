/** @type {import('next').NextConfig} */
const nextConfig = {
  headers: async () => [
    {
      // Never cache the service worker so PWA updates roll out immediately
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
    },
  ],
};
export default nextConfig;
