import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isSafeImageUrl,
  isSafeExternalUrl,
  isValidOrderStatus,
  normalizeSlug,
} from "../src/lib/validation.ts";

describe("Input & Security Validation", () => {
  describe("isSafeImageUrl", () => {
    it("accepts safe relative paths, http(s) URLs, and bitmap base64 data URIs", () => {
      assert.equal(isSafeImageUrl("/uploads/curated/sample.png"), true);
      assert.equal(isSafeImageUrl("https://cdn.example.com/img.webp"), true);
      assert.equal(
        isSafeImageUrl("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB"),
        true
      );
      assert.equal(
        isSafeImageUrl("data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/"),
        true
      );
    });

    it("blocks XSS vectors, SVG data URIs, protocol-relative URLs, and invalid types", () => {
      assert.equal(isSafeImageUrl("javascript:alert(1)"), false);
      assert.equal(isSafeImageUrl("//evil.example.com/payload.png"), false);
      assert.equal(
        isSafeImageUrl("data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+"),
        false
      );
      assert.equal(
        isSafeImageUrl("data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=="),
        false
      );
      assert.equal(isSafeImageUrl(""), false);
      assert.equal(isSafeImageUrl(null), false);
      assert.equal(isSafeImageUrl(12345), false);
    });
  });

  describe("isSafeExternalUrl", () => {
    it("accepts valid http/https delivery links", () => {
      assert.equal(
        isSafeExternalUrl("https://drive.google.com/file/d/abc123/view"),
        true
      );
      assert.equal(isSafeExternalUrl("http://example.com/files/report.pdf"), true);
    });

    it("rejects non-http protocols and malformed URLs", () => {
      assert.equal(isSafeExternalUrl("javascript:void(0)"), false);
      assert.equal(isSafeExternalUrl("file:///etc/passwd"), false);
      assert.equal(isSafeExternalUrl("not-a-url"), false);
      assert.equal(isSafeExternalUrl(""), false);
      assert.equal(isSafeExternalUrl("https://example.com/" + "a".repeat(2050)), false);
    });
  });

  describe("isValidOrderStatus", () => {
    it("accepts only supported Prisma Status enum values", () => {
      assert.equal(isValidOrderStatus("PENDING_DEPOSIT"), true);
      assert.equal(isValidOrderStatus("IN_PROGRESS"), true);
      assert.equal(isValidOrderStatus("DELIVERED"), true);
      assert.equal(isValidOrderStatus("CANCELLED"), false);
      assert.equal(isValidOrderStatus(""), false);
      assert.equal(isValidOrderStatus(null), false);
    });
  });

  describe("normalizeSlug", () => {
    it("creates clean URL-safe slugs for English and Thai inputs", () => {
      assert.equal(normalizeSlug("  Excel Models 2026!  "), "excel-models-2026");
      assert.equal(normalizeSlug("บัญชี & การเงิน---ใหม่"), "บัญชี-การเงิน-ใหม่");
      assert.equal(normalizeSlug("<script>alert(1)</script>"), "scriptalert1script");
    });
  });
});
