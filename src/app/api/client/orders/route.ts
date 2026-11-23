import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const query = String(body.query || body.lineUid || body.orderCode || body.search || "").trim();

    // ตรวจสอบว่ามีการส่งคำค้นหามาหรือไม่
    if (!query) {
      return NextResponse.json(
        { error: "กรุณาระบุ รหัสออเดอร์ (เช่น HW-2401) หรือ เบอร์โทรศัพท์" },
        { status: 400 }
      );
    }

    const sanitized = query.slice(0, 100);
    const upperCode = sanitized.toUpperCase();

    // 1. ค้นหาโดยตรงจาก Order Code (เช่น HW-2401 หรือตัวเลข 2401)
    const matchedByCode = await prisma.order.findFirst({
      where: {
        OR: [
          { orderCode: upperCode },
          { orderCode: `HW-${upperCode}` },
          { id: sanitized },
        ],
      },
      include: {
        customer: {
          select: { displayName: true },
        },
      },
    });

    if (matchedByCode) {
      return NextResponse.json([matchedByCode], { status: 200 });
    }

    // 2. ค้นหาจากข้อมูลลูกค้า (เบอร์โทรศัพท์, LINE UID หรือชื่อลูกค้า)
    const customer = await prisma.customer.findFirst({
      where: {
        OR: [
          { phone: sanitized },
          { lineUid: sanitized },
          { displayName: { equals: sanitized, mode: "insensitive" } },
        ],
      },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          include: {
            customer: {
              select: { displayName: true },
            },
          },
        },
      },
    });

    if (!customer || customer.orders.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(customer.orders, { status: 200 });
  } catch (error) {
    console.error("Client orders error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการค้นหาสถานะงาน" },
      { status: 500 }
    );
  }
}
