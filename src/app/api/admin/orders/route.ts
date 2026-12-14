import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyAdminToken } from "@/lib/auth";
import { isValidOrderStatus } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // ตรวจสอบ Token ก่อน — ถ้าไม่ผ่านจะ return 401 ทันที
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    });
    return NextResponse.json(orders);
  } catch (error) {
    console.error("Failed to fetch admin orders:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูล" }, { status: 500 });
  }
}

// Helper: สร้างรหัสออเดอร์จำง่าย เช่น HW-4821
function generateOrderCode(): string {
  const random4 = Math.floor(1000 + Math.random() * 9000);
  return `HW-${random4}`;
}

export async function POST(req: NextRequest) {
  // ตรวจสอบ Token ก่อน — ถ้าไม่ผ่านจะ return 401 ทันที
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { lineUid, displayName, phone, title, totalPrice, status, dueDate } = body;

    if (!displayName?.trim() || !title?.trim() || Number.isNaN(Number(totalPrice)) || Number(totalPrice) < 0) {
      return NextResponse.json(
        { error: "ข้อมูลไม่ครบถ้วนหรือราคาไม่ถูกต้อง (กรุณากรอกชื่อลูกค้า, ชื่องาน และราคาตั้งแต่ 0 ขึ้นไป)" },
        { status: 400 }
      );
    }

    if (status !== undefined && !isValidOrderStatus(status)) {
      return NextResponse.json(
        { error: "สถานะออเดอร์ไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    // สร้าง lineUid จำลองหากไม่ได้ระบุ (เช่น ลูกค้าสั่งผ่านเบอร์โทรหรือหน้าร้าน)
    const effectiveLineUid =
      lineUid?.trim() || `GEN-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const effectivePhone = phone?.trim() || null;

    const customer = await prisma.customer.upsert({
      where: { lineUid: effectiveLineUid },
      update: {
        displayName: displayName.trim(),
        ...(effectivePhone && { phone: effectivePhone }),
      },
      create: {
        lineUid: effectiveLineUid,
        displayName: displayName.trim(),
        phone: effectivePhone,
      },
    });

    // สุ่มรหัสออเดอร์ที่ไม่ซ้ำ
    let orderCode = generateOrderCode();
    for (let i = 0; i < 5; i++) {
      const existing = await prisma.order.findUnique({ where: { orderCode } });
      if (!existing) break;
      orderCode = generateOrderCode();
    }

    const newOrder = await prisma.order.create({
      data: {
        orderCode,
        customerId: customer.id,
        title: title.trim(),
        totalPrice: Number(totalPrice),
        status: status || "PENDING_DEPOSIT",
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: { customer: true },
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    console.error("Failed to create order:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้างออเดอร์" }, { status: 500 });
  }
}
