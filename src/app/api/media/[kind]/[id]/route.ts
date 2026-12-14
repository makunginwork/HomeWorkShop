import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { parseDataImageUrl } from "@/lib/media";
import { isSafeImageUrl } from "@/lib/validation";

type MediaKind = "portfolio" | "portfolio-image" | "post";

const ALLOWED_KINDS = new Set<MediaKind>([
  "portfolio",
  "portfolio-image",
  "post",
]);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ kind: string; id: string }> }
) {
  const { kind, id } = await params;

  if (!ALLOWED_KINDS.has(kind as MediaKind) || !id || id.length > 100) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    let rawImage: string | null = null;
    let isImmutable = false;

    if (kind === "portfolio-image") {
      const record = await prisma.portfolioImage.findUnique({
        where: { id },
        select: {
          imageUrl: true,
          portfolio: { select: { published: true } },
        },
      });
      if (!record || !record.portfolio.published) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      rawImage = record.imageUrl;
      isImmutable = true;
    } else if (kind === "portfolio") {
      const record = await prisma.portfolio.findUnique({
        where: { id },
        select: { imageUrl: true, published: true },
      });
      if (!record || !record.published) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      rawImage = record.imageUrl;
      isImmutable = Boolean(req.nextUrl.searchParams.get("v"));
    } else if (kind === "post") {
      const record = await prisma.post.findUnique({
        where: { id },
        select: { coverImage: true, published: true },
      });
      if (!record || !record.published) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      rawImage = record.coverImage;
      isImmutable = Boolean(req.nextUrl.searchParams.get("v"));
    }

    if (!rawImage) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const parsed = parseDataImageUrl(rawImage);
    if (parsed) {
      return new NextResponse(new Uint8Array(parsed.buffer), {
        status: 200,
        headers: {
          "Content-Type": parsed.mimeType,
          "Content-Length": String(parsed.buffer.length),
          "Cache-Control": isImmutable
            ? "public, max-age=31536000, immutable"
            : "public, s-maxage=3600, stale-while-revalidate=86400",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    if (isSafeImageUrl(rawImage)) {
      const target = rawImage.startsWith("/")
        ? new URL(rawImage, req.url)
        : rawImage;
      return NextResponse.redirect(target, 302);
    }

    return NextResponse.json({ error: "Invalid image" }, { status: 400 });
  } catch (error) {
    console.error("Media serve error:", error);
    return NextResponse.json({ error: "Failed to serve media" }, { status: 500 });
  }
}
