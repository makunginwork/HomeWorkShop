const DATA_IMAGE_REGEX =
  /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/i;

export function isDataImageUrl(url: string | null | undefined): boolean {
  return typeof url === "string" && url.startsWith("data:image/");
}

export function parseDataImageUrl(
  dataUrl: string
): { mimeType: string; buffer: Buffer } | null {
  const match = DATA_IMAGE_REGEX.exec(dataUrl.trim());
  if (!match) return null;
  const mimeType = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) return null;
  return { mimeType, buffer };
}

function toVersionParam(updatedAt?: Date | string | null): string {
  if (!updatedAt) return "";
  const ts = updatedAt instanceof Date ? updatedAt.getTime() : new Date(updatedAt).getTime();
  return Number.isNaN(ts) ? "" : `?v=${ts}`;
}

/**
 * แปลงรูปภาพหน้าปกผลงานที่เป็น Base64 Data URL ให้เป็น URL แบบแคชได้ (/api/media/...)
 * เพื่อลดขนาด HTML payload จากหลักร้อย KB เหลือไม่กี่สิบ KB และรองรับ Browser/Edge Cache
 */
export function resolvePortfolioCoverUrl(
  portfolioId: string,
  imageUrl: string | null | undefined,
  updatedAt?: Date | string | null
): string | null {
  if (!imageUrl) return null;
  if (isDataImageUrl(imageUrl)) {
    return `/api/media/portfolio/${portfolioId}${toVersionParam(updatedAt)}`;
  }
  return imageUrl;
}

export function resolvePortfolioImageUrl(
  imageId: string,
  imageUrl: string | null | undefined
): string {
  if (!imageUrl) return "";
  if (isDataImageUrl(imageUrl)) {
    return `/api/media/portfolio-image/${imageId}`;
  }
  return imageUrl;
}

export function resolvePostCoverUrl(
  postId: string,
  coverImage: string | null | undefined,
  updatedAt?: Date | string | null
): string | null {
  if (!coverImage) return null;
  if (isDataImageUrl(coverImage)) {
    return `/api/media/post/${postId}${toVersionParam(updatedAt)}`;
  }
  return coverImage;
}
