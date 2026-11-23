import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken } from "@/lib/auth";

// POST /api/admin/upload — อัปโหลดรูปภาพ (Serverless Ready & Secured)
export async function POST(req: NextRequest) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "ไม่พบไฟล์ที่ต้องการอัปโหลด" }, { status: 400 });
    }

    // ตรวจสอบประเภทไฟล์ — อนุญาตเฉพาะภาพ Bitmap ที่ปลอดภัย (JPEG, PNG, WebP, GIF)
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "อนุญาตเฉพาะไฟล์รูปภาพ (JPEG, PNG, WebP, GIF)" },
        { status: 400 }
      );
    }

    // จำกัดขนาดไฟล์ 8MB
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "ไฟล์มีขนาดใหญ่เกิน 8MB" },
        { status: 400 }
      );
    }

    // แปลงไฟล์เป็น Data URL สำหรับ Serverless (Vercel) ปลอดภัย 100%
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;

    return NextResponse.json({ url: dataUrl }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการอัปโหลดไฟล์" },
      { status: 500 }
    );
  }
}
