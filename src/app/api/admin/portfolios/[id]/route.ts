import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";
import { verifyAdminToken } from "@/lib/auth";
import { isSafeImageUrl } from "@/lib/validation";

// PUT /api/admin/portfolios/[id] — แก้ไขผลงาน (รองรับหลายรูปภาพ)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    const body = await req.json();
    const { categoryId, title, description, imageUrl, published, images, sortOrder } = body;

    const existingBefore = await prisma.portfolio.findUnique({
      where: { id },
      select: { category: { select: { slug: true } } },
    });

    // ตรวจสอบรูปภาพและความปลอดภัยของ URL
    let imageList: string[] | undefined = undefined;
    if (Array.isArray(images)) {
      imageList = images
        .filter((img): img is string => typeof img === "string" && Boolean(img.trim()))
        .map((s) => s.trim());
      if (imageList.some((url) => !isSafeImageUrl(url))) {
        return NextResponse.json(
          { error: "รูปแบบ URL รูปภาพไม่ถูกต้องหรือไม่ปลอดภัย" },
          { status: 400 }
        );
      }
    }

    const coverUrl =
      imageUrl !== undefined
        ? imageUrl?.trim() || (imageList && imageList.length > 0 ? imageList[0] : null)
        : undefined;

    if (coverUrl && !isSafeImageUrl(coverUrl)) {
      return NextResponse.json(
        { error: "รูปแบบ URL รูปหน้าปกไม่ถูกต้องหรือไม่ปลอดภัย" },
        { status: 400 }
      );
    }

    const updated = await prisma.portfolio.update({
      where: { id },
      data: {
        ...(categoryId !== undefined && { categoryId }),
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && {
          description: description?.trim() || null,
        }),
        ...(coverUrl !== undefined && { imageUrl: coverUrl }),
        ...(published !== undefined && { published }),
        ...(sortOrder !== undefined && !Number.isNaN(Number(sortOrder)) && {
          sortOrder: Number(sortOrder),
        }),
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    // ถ้ามีการส่ง images เข้ามา ให้ sync portfolioImage
    if (imageList !== undefined) {
      await prisma.portfolioImage.deleteMany({ where: { portfolioId: id } });
      if (imageList.length > 0) {
        await prisma.portfolioImage.createMany({
          data: imageList.map((imgUrl, idx) => ({
            portfolioId: id,
            imageUrl: imgUrl,
            sortOrder: idx,
          })),
        });
      }
    }

    const finalPortfolio = await prisma.portfolio.findUnique({
      where: { id },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    // อัปเดตแคช CDN หน้าเว็บทันที (รวมถึงหมวดเดิมกรณีย้ายหมวด)
    revalidatePath("/");
    revalidatePath("/portfolio");
    if (existingBefore?.category?.slug) {
      revalidatePath(`/portfolio/${existingBefore.category.slug}`);
    }
    if (finalPortfolio?.category?.slug) {
      revalidatePath(`/portfolio/${finalPortfolio.category.slug}`);
    }

    return NextResponse.json(finalPortfolio || updated);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "ไม่พบผลงานนี้ในระบบ" },
        { status: 404 }
      );
    }
    console.error("Error updating portfolio:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการแก้ไขผลงาน" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/portfolios/[id] — ลบผลงาน
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    const deleted = await prisma.portfolio.delete({
      where: { id },
      include: { category: { select: { slug: true } } },
    });

    // อัปเดตแคช CDN หน้าเว็บทันที
    revalidatePath("/");
    revalidatePath("/portfolio");
    if (deleted.category?.slug) {
      revalidatePath(`/portfolio/${deleted.category.slug}`);
    }

    return NextResponse.json({ message: "ลบผลงานสำเร็จ" });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "ไม่พบผลงานนี้ในระบบ" },
        { status: 404 }
      );
    }
    console.error("Error deleting portfolio:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการลบผลงาน" },
      { status: 500 }
    );
  }
}
