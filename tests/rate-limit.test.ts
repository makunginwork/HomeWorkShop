import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  consumeRateLimit,
  getClientIp,
  isRateLimited,
  resetRateLimit,
} from "../src/lib/rate-limit.ts";

describe("Sliding-Window Rate Limiter", () => {
  it("extracts client IP from x-forwarded-for, x-real-ip, or fallback", () => {
    const reqForwarded = new Request("http://localhost/api/test", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    assert.equal(getClientIp(reqForwarded), "203.0.113.10");

    const reqRealIp = new Request("http://localhost/api/test", {
      headers: { "x-real-ip": "198.51.100.7" },
    });
    assert.equal(getClientIp(reqRealIp), "198.51.100.7");

    const reqNoIp = new Request("http://localhost/api/test");
    assert.equal(getClientIp(reqNoIp), "unknown-ip");
  });

  it("enforces maxRequests within the window and blocks subsequent calls", () => {
    const ns = "test-ns-enforce";
    const key = "192.0.2.1";
    resetRateLimit(ns, key);

    const first = consumeRateLimit(ns, key, 2, 10_000);
    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);

    const second = consumeRateLimit(ns, key, 2, 10_000);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    assert.equal(isRateLimited(ns, key, 2), true);

    const third = consumeRateLimit(ns, key, 2, 10_000);
    assert.equal(third.allowed, false);
    assert.equal(third.remaining, 0);
    assert.ok(third.retryAfterSec >= 1);

    resetRateLimit(ns, key);
    assert.equal(isRateLimited(ns, key, 2), false);
  });

  it("resets bucket automatically after the time window expires", async () => {
    const ns = "test-ns-expiry";
    const key = "192.0.2.2";
    resetRateLimit(ns, key);

    assert.equal(consumeRateLimit(ns, key, 1, 30).allowed, true);
    assert.equal(consumeRateLimit(ns, key, 1, 30).allowed, false);

    await new Promise((resolve) => setTimeout(resolve, 50));

    assert.equal(isRateLimited(ns, key, 1), false);
    assert.equal(consumeRateLimit(ns, key, 1, 30).allowed, true);
  });
});
