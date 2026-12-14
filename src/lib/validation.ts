const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export const VALID_ORDER_STATUSES = [
  "PENDING_DEPOSIT",
  "IN_PROGRESS",
  "DELIVERED",
] as const;

export type ValidOrderStatus = (typeof VALID_ORDER_STATUSES)[number];

/**
 * ตรวจสอบ URL รูปภาพที่ปลอดภัยสำหรับ <img>
 * อนุญาตเฉพาะ:
 * - Path ภายในโปรเจกต์ที่ขึ้นต้นด้วย `/` (แต่ไม่ใช่ `//`)
 * - URL แบบ http:// หรือ https://
 * - Data URL ภาพ Bitmap (JPEG, PNG, WebP, GIF) เท่านั้น (บล็อก SVG/HTML/JS XSS)
 */
export function isSafeImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed.length <= 2048;
  }

  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    // ป้องกัน payload ขนาดใหญ่ผิดปกติ (>12MB base64)
    return trimmed.length <= 16 * 1024 * 1024;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * ตรวจสอบลิงก์ภายนอกที่ปลอดภัย (เช่น ลิงก์ดาวน์โหลดไฟล์ส่งงาน Google Drive / OneDrive)
 */
export function isSafeExternalUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * ตรวจสอบสถานะออเดอร์ว่าตรงตาม Enum ที่รองรับ
 */
export function isValidOrderStatus(value: unknown): value is ValidOrderStatus {
  return (
    typeof value === "string" &&
    (VALID_ORDER_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * แปลง slug ให้สะอาดและปลอดภัยต่อ URL
 */
export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0E00-\u0E7F-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
