import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CRITICAL SECURITY FIX:
  // DO NOT define 'env' with DATABASE_URL, ADMIN_PASSWORD, or JWT_SECRET.
  // Next.js 'env' config automatically inlines values into client-side browser bundles!
  // Configure those secrets in local .env (gitignored) or Vercel Environment Variables.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
