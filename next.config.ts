import type { NextConfig } from "next";

// Fallback environment variables on server runtime only
const defaultDbUrl =
  "postgresql://neondb_owner:npg_1hcZf4ptaTYL@ep-frosty-fire-ayfgc4d4-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = defaultDbUrl;
}
if (!process.env.ADMIN_PASSWORD) {
  process.env.ADMIN_PASSWORD = "12345678";
}
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "supersecretjwtkey_homework_shop_2026_secured";
}

const nextConfig: NextConfig = {
  // CRITICAL SECURITY FIX:
  // DO NOT define 'env' with DATABASE_URL, ADMIN_PASSWORD, or JWT_SECRET.
  // Next.js 'env' config automatically inlines values into client-side browser bundles!
  // Keeping them strictly in Node.js server runtime prevents secret leakage.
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
