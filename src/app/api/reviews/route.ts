import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET /api/reviews — ดึงรีวิวที่เปิดให้แสดงผล (ตัด lineUid ออกเพื่อความปลอดภัยข้อมูลส่วนบุคคล)
export async function GET() {
  try {
    const reviews = await prisma.review.findMany({
      where: { visible: true },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        authorName: true,
        rating: true,
        comment: true,
        visible: true,
        createdAt: true,
      },
    });
    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "ไม่สามารถดึงข้อมูลรีวิวได้" },
      { status: 500 }
    );
  }
}

// POST /api/reviews — ลูกค้าส่งรีวิวและคะแนนบริการ (มี Rate Limit + Privacy Guard)
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = consumeRateLimit("public-reviews", ip, 3, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "คุณส่งรีวิวถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง" },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { authorName, rating, comment, lineUid, website } = body;

    // Honeypot anti-bot trap (silent accept without writing spam)
    if (typeof website === "string" && website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    if (!authorName || typeof authorName !== "string" || !authorName.trim()) {
      return NextResponse.json(
        { error: "กรุณาระบุชื่อของคุณ" },
        { status: 400 }
      );
    }

    const ratingNum = parseInt(String(rating), 10);
    if (Number.isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json(
        { error: "คะแนนต้องอยู่ระหว่าง 1 ถึง 5 ดาว" },
        { status: 400 }
      );
    }

    if (!comment || typeof comment !== "string" || comment.trim().length < 3) {
      return NextResponse.json(
        { error: "กรุณาระบุข้อความรีวิวอย่างน้อย 3 ตัวอักษร" },
        { status: 400 }
      );
    }

    const newReview = await prisma.review.create({
      data: {
        authorName: authorName.trim().slice(0, 50),
        rating: ratingNum,
        comment: comment.trim().slice(0, 1000),
        lineUid:
          typeof lineUid === "string" && lineUid.trim()
            ? lineUid.trim().slice(0, 100)
            : null,
        visible: true,
      },
      select: {
        id: true,
        authorName: true,
        rating: true,
        comment: true,
        visible: true,
        createdAt: true,
      },
    });

    revalidatePath("/");

    return NextResponse.json(newReview, { status: 201 });
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกรีวิวได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
