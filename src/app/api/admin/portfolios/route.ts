import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { verifyAdminToken } from "@/lib/auth";
import { isSafeImageUrl } from "@/lib/validation";

export const dynamic = "force-dynamic";

// GET /api/admin/portfolios — ดึงผลงานทั้งหมดพร้อมรูปภาพ
export async function GET(req: NextRequest) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const portfolios = await prisma.portfolio.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });
    return NextResponse.json(portfolios);
  } catch (error) {
    console.error("Error fetching portfolios:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการดึงข้อมูลผลงาน" },
      { status: 500 }
    );
  }
}

// POST /api/admin/portfolios — เพิ่มผลงานใหม่ (รองรับหลายรูปภาพ)
export async function POST(req: NextRequest) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { categoryId, title, description, imageUrl, published, images, sortOrder } = body;

    if (!categoryId || !title?.trim()) {
      return NextResponse.json(
        { error: "กรุณากรอก ประเภทงาน และ ชื่อผลงาน" },
        { status: 400 }
      );
    }

    const rawImages: string[] = Array.isArray(images)
      ? images.filter((img): img is string => typeof img === "string" && Boolean(img.trim())).map((s) => s.trim())
      : imageUrl?.trim()
      ? [imageUrl.trim()]
      : [];

    if (rawImages.some((url) => !isSafeImageUrl(url))) {
      return NextResponse.json(
        { error: "รูปแบบ URL รูปภาพไม่ถูกต้องหรือไม่ปลอดภัย (รองรับเฉพาะ https://, /uploads/... หรือภาพ bitmap)" },
        { status: 400 }
      );
    }

    const coverCandidate = imageUrl?.trim() || (rawImages.length > 0 ? rawImages[0] : null);
    if (coverCandidate && !isSafeImageUrl(coverCandidate)) {
      return NextResponse.json(
        { error: "รูปแบบ URL รูปหน้าปกไม่ถูกต้องหรือไม่ปลอดภัย" },
        { status: 400 }
      );
    }
    const imageList = rawImages;
    const coverUrl = coverCandidate;

    const portfolio = await prisma.portfolio.create({
      data: {
        categoryId,
        title: title.trim(),
        description: description?.trim() || null,
        imageUrl: coverUrl,
        published: published ?? true,
        sortOrder: sortOrder !== undefined && !Number.isNaN(Number(sortOrder)) ? Number(sortOrder) : 0,
        images: {
          create: imageList.map((imgUrl, idx) => ({
            imageUrl: imgUrl,
            sortOrder: idx,
          })),
        },
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    // อัปเดตแคช CDN หน้าเว็บทันที
    revalidatePath("/");
    revalidatePath("/portfolio");
    if (portfolio.category?.slug) {
      revalidatePath(`/portfolio/${portfolio.category.slug}`);
    }

    return NextResponse.json(portfolio, { status: 201 });
  } catch (error) {
    console.error("Error creating portfolio:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการเพิ่มผลงาน" },
      { status: 500 }
    );
  }
}
