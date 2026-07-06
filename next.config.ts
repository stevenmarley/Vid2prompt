import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Force Webpack for production builds — OpenNext Cloudflare doesn't support
  // Turbopack's SSR chunk format yet (causes ChunkLoadError at runtime).
  // Turbopack is still used for `next dev` automatically.
  bundler: "webpack",

  // Security headers
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },

  // API route config for large file uploads
  experimental: {
    serverActions: {
      bodySizeLimit: "100mb",
    },
  },
};

export default nextConfig;
