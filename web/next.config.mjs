// The browser only talks to this site. Calls to /api go on to the Python engine.
const ENGINE = process.env.ENGINE_URL || "http://127.0.0.1:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Reports can be up to 20 MB. Without this line Next.js cuts uploads at 10 MB.
  experimental: { proxyClientMaxBodySize: "21mb" },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${ENGINE}/api/:path*` }];
  },
};

export default nextConfig;
