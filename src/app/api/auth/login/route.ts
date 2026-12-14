import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import crypto from "crypto";
import {
  consumeRateLimit,
  getClientIp,
  isRateLimited,
  resetRateLimit,
} from "@/lib/rate-limit";

const LOGIN_NAMESPACE = "admin-login";
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;

// Constant-time string comparison to prevent timing attacks
function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(req: Request) {
  const ip = getClientIp(req);

  // 1. ตรวจสอบการพยายามล็อกอินผิดซ้ำ (Brute-force protection)
  if (isRateLimited(LOGIN_NAMESPACE, ip, MAX_LOGIN_ATTEMPTS)) {
    return NextResponse.json(
      { error: "ป้อนรหัสผ่านผิดเกิน 5 ครั้ง กรุณารอ 5 นาทีแล้วลองใหม่อีกครั้ง" },
      { status: 429 }
    );
  }

  try {
    const rawAdminPassword = process.env.ADMIN_PASSWORD;
    const secretKey = process.env.JWT_SECRET;
    if (!rawAdminPassword || !secretKey) {
      return NextResponse.json(
        { error: "Server configuration error: missing auth environment variables" },
        { status: 500 },
      );
    }

    const { password } = await req.json();

    const expectedPassword = rawAdminPassword
      .trim()
      .replace(/^["']|["']$/g, "");

    const inputPassword =
      typeof password === "string"
        ? password.trim().replace(/^["']|["']$/g, "")
        : "";

    // 2. ตรวจสอบรหัสผ่านด้วย Constant-Time Comparison
    if (!inputPassword || !safeCompare(inputPassword, expectedPassword)) {
      consumeRateLimit(LOGIN_NAMESPACE, ip, MAX_LOGIN_ATTEMPTS, LOGIN_WINDOW_MS);
      return NextResponse.json(
        { error: "รหัสผ่านไม่ถูกต้อง" },
        { status: 401 },
      );
    }

    // รหัสผ่านถูกต้อง ล้างประวัติการพยายามล็อกอินผิด
    resetRateLimit(LOGIN_NAMESPACE, ip);

    // 3. สร้าง JWT Token เข้ารหัสด้วย HS256
    const secret = new TextEncoder().encode(secretKey);
    const alg = "HS256";

    const token = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime("24h") // หมดอายุใน 24 ชั่วโมง
      .sign(secret);

    // 4. ฝัง Token ลงใน HttpOnly Cookie
    const response = NextResponse.json({ success: true }, { status: 200 });
    response.cookies.set({
      name: "admin_token",
      value: token,
      httpOnly: true, // ป้องกันการถูกดึงค่าผ่าน JavaScript (กัน XSS Attack)
      secure: process.env.NODE_ENV === "production", // บังคับใช้ HTTPS ในโหมด Production
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 1 วัน
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดภายในระบบ" },
      { status: 500 },
    );
  }
}
