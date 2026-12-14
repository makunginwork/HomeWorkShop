import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";
import { verifyAdminToken } from "@/lib/auth";
import { isSafeExternalUrl, isValidOrderStatus } from "@/lib/validation";

// PUT /api/admin/orders/[id] — อัปเดตรายละเอียด สถานะ ลิงก์ไฟล์ กำหนดส่ง และข้อมูลลูกค้า
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    const body = await req.json();
    const { title, totalPrice, status, fileLink, dueDate, displayName, phone } = body;

    if (totalPrice !== undefined && (Number.isNaN(Number(totalPrice)) || Number(totalPrice) < 0)) {
      return NextResponse.json(
        { error: "รูปแบบราคาค่าบริการไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    if (status !== undefined && !isValidOrderStatus(status)) {
      return NextResponse.json(
        { error: "สถานะออเดอร์ไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    if (fileLink !== undefined && fileLink?.trim() && !isSafeExternalUrl(fileLink)) {
      return NextResponse.json(
        { error: "ลิงก์ไฟล์งานต้องขึ้นต้นด้วย https:// หรือ http:// เท่านั้น" },
        { status: 400 },
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        ...(title !== undefined && title.trim() && { title: title.trim() }),
        ...(totalPrice !== undefined && { totalPrice: Number(totalPrice) }),
        ...(status !== undefined && { status }),
        ...(fileLink !== undefined && { fileLink: fileLink?.trim() || null }),
        ...(dueDate !== undefined && {
          dueDate: dueDate ? new Date(dueDate) : null,
        }),
        ...((displayName !== undefined || phone !== undefined) && {
          customer: {
            update: {
              ...(displayName !== undefined && displayName.trim() && {
                displayName: displayName.trim(),
              }),
              ...(phone !== undefined && { phone: phone?.trim() || null }),
            },
          },
        }),
      },
      include: { customer: true },
    });

    return NextResponse.json(updatedOrder, { status: 200 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลออเดอร์นี้ในระบบ" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการอัปเดตออเดอร์" },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/orders/[id] — ลบออเดอร์
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;

    await prisma.order.delete({ where: { id } });

    return NextResponse.json({ message: "ลบออเดอร์สำเร็จ" }, { status: 200 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลออเดอร์นี้ในระบบ" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการลบออเดอร์" },
      { status: 500 },
    );
  }
}
