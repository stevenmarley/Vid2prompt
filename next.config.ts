import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ytdl-core uses Node.js native modules that need to be bundled server-side
  serverExternalPackages: ["@distube/ytdl-core"],
  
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
