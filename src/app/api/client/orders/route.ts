import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { lineUid } = body;

    // ตรวจสอบความถูกต้องของ Line UID
    if (!lineUid || typeof lineUid !== "string" || !lineUid.trim()) {
      return NextResponse.json(
        { error: "ไม่อนุญาตให้เข้าถึง: ขาดข้อมูลระบุตัวตน" },
        { status: 400 }
      );
    }

    const sanitizedUid = lineUid.trim().slice(0, 100);

    // ค้นหาลูกค้าและดึงออเดอร์ทั้งหมดของลูกค้ารายนี้ เรียงจากงานล่าสุดไปหางานเก่า
    const customer = await prisma.customer.findUnique({
      where: { lineUid: sanitizedUid },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    // หากไม่พบลูกค้า ให้ส่งอาร์เรย์ว่างกลับไป
    if (!customer) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(customer.orders, { status: 200 });
  } catch (error) {
    console.error("Client orders error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการดึงข้อมูลออเดอร์ลูกค้า" },
      { status: 500 }
    );
  }
}
