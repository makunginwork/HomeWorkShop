import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";
import { verifyAdminToken } from "@/lib/auth";
import { isSafeImageUrl, normalizeSlug } from "@/lib/validation";
import type { UpdatePostPayload } from "@/types";

// GET /api/admin/posts/[id] — ดึงบทความเดี่ยวพร้อม content สำหรับแก้ไข
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "ไม่พบบทความนี้ในระบบ" }, { status: 404 });
    }
    return NextResponse.json(post);
  } catch {
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการโหลดบทความ" },
      { status: 500 },
    );
  }
}

// PUT /api/admin/posts/[id] — แก้ไขบทความ
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    const body: UpdatePostPayload = await req.json();
    const { title, slug, content, published, coverImage } = body;

    const existingBefore = await prisma.post.findUnique({
      where: { id },
      select: { slug: true },
    });

    let cleanSlug: string | undefined;
    if (slug !== undefined) {
      cleanSlug = normalizeSlug(slug);
      if (!cleanSlug) {
        return NextResponse.json(
          { error: "รูปแบบ Slug ไม่ถูกต้อง" },
          { status: 400 },
        );
      }
      const existing = await prisma.post.findFirst({
        where: { slug: cleanSlug, NOT: { id } },
      });
      if (existing) {
        return NextResponse.json(
          { error: `Slug "${cleanSlug}" ถูกใช้งานโดยบทความอื่นแล้ว` },
          { status: 409 },
        );
      }
    }

    if (coverImage !== undefined && coverImage?.trim() && !isSafeImageUrl(coverImage)) {
      return NextResponse.json(
        { error: "รูปแบบ URL ภาพปกบทความไม่ถูกต้องหรือไม่ปลอดภัย" },
        { status: 400 },
      );
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(cleanSlug !== undefined && { slug: cleanSlug }),
        ...(content !== undefined && { content: content.trim() }),
        ...(published !== undefined && { published }),
        ...(coverImage !== undefined && {
          coverImage: coverImage?.trim() || null,
        }),
      },
    });

    revalidatePath("/blog");
    if (existingBefore?.slug && existingBefore.slug !== updatedPost.slug) {
      revalidatePath(`/blog/${existingBefore.slug}`);
    }
    revalidatePath(`/blog/${updatedPost.slug}`);

    return NextResponse.json(updatedPost, { status: 200 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "ไม่พบบทความนี้ในระบบ" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการแก้ไขบทความ" },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/posts/[id] — ลบบทความ
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await verifyAdminToken(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    const deleted = await prisma.post.delete({ where: { id } });

    revalidatePath("/blog");
    revalidatePath(`/blog/${deleted.slug}`);

    return NextResponse.json({ message: "ลบบทความสำเร็จ" }, { status: 200 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "ไม่พบบทความนี้ในระบบ" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการลบบทความ" },
      { status: 500 },
    );
  }
}
