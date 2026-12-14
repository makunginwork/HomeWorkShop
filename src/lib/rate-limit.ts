interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const stores = new Map<string, Map<string, RateLimitBucket>>();

function getStore(namespace: string): Map<string, RateLimitBucket> {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map<string, RateLimitBucket>();
    stores.set(namespace, store);
  }
  return store;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "unknown-ip";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * ตรวจสอบและนับจำนวนคำขอต่อ IP ภายในหน้าต่างเวลาที่กำหนด
 */
export function consumeRateLimit(
  namespace: string,
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const store = getStore(namespace);
  const now = Date.now();

  // เก็บกวาดรายการหมดอายุเป็นระยะเพื่อป้องกัน Memory โตไม่จำกัด
  if (store.size > 2000) {
    for (const [k, v] of store.entries()) {
      if (now > v.resetAt) store.delete(k);
    }
  }

  const record = store.get(key);
  if (!record || now > record.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (record.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }

  record.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - record.count),
    retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
  };
}

/**
 * ตรวจเช็คสถานะ Rate Limit โดยยังไม่เพิ่มตัวนับ (เหมาะสำหรับหน้า Login ที่นับเฉพาะตอนใส่รหัสผิด)
 */
export function isRateLimited(
  namespace: string,
  key: string,
  maxRequests: number
): boolean {
  const store = getStore(namespace);
  const now = Date.now();
  const record = store.get(key);
  if (!record) return false;
  if (now > record.resetAt) {
    store.delete(key);
    return false;
  }
  return record.count >= maxRequests;
}

export function resetRateLimit(namespace: string, key: string): void {
  getStore(namespace).delete(key);
}
