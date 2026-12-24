import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isSafeImageUrl,
  isSafeExternalUrl,
  isValidOrderStatus,
  normalizeSlug,
  VALID_ORDER_STATUSES,
} from "../src/lib/validation.ts";

describe("Input & Security Validation (Exhaustive)", () => {
  describe("isSafeImageUrl", () => {
    it("accepts safe relative paths, http(s) URLs, and all bitmap base64 types", () => {
      assert.equal(isSafeImageUrl("/uploads/curated/sample.png"), true);
      assert.equal(isSafeImageUrl("/api/media/portfolio/abc?v=123"), true);
      assert.equal(isSafeImageUrl("https://cdn.example.com/img.webp"), true);
      assert.equal(isSafeImageUrl("http://localhost:3000/test.jpg"), true);
      assert.equal(
        isSafeImageUrl("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB"),
        true
      );
      assert.equal(
        isSafeImageUrl("data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/"),
        true
      );
      assert.equal(isSafeImageUrl("data:image/webp;base64,UklGRh4AAABXRUJQ"), true);
      assert.equal(isSafeImageUrl("data:image/gif;base64,R0lGODlhAQABAIAAAA=="), true);
    });

    it("blocks XSS vectors, SVG data URIs, protocol-relative URLs, and bad protocols", () => {
      assert.equal(isSafeImageUrl("javascript:alert(1)"), false);
      assert.equal(isSafeImageUrl("JAVASCRIPT:alert(1)"), false);
      assert.equal(isSafeImageUrl("vbscript:msgbox(1)"), false);
      assert.equal(isSafeImageUrl("//evil.example.com/payload.png"), false);
      assert.equal(
        isSafeImageUrl("data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+"),
        false
      );
      assert.equal(
        isSafeImageUrl("data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=="),
        false
      );
      assert.equal(isSafeImageUrl("ftp://files.example.com/img.png"), false);
    });

    it("enforces path length limits and rejects non-string or empty inputs", () => {
      assert.equal(isSafeImageUrl("/" + "a".repeat(2047)), true);
      assert.equal(isSafeImageUrl("/" + "a".repeat(2048)), false);
      assert.equal(isSafeImageUrl(""), false);
      assert.equal(isSafeImageUrl("   "), false);
      assert.equal(isSafeImageUrl(null), false);
      assert.equal(isSafeImageUrl(undefined), false);
      assert.equal(isSafeImageUrl({ url: "https://example.com/a.png" }), false);
    });
  });

  describe("isSafeExternalUrl", () => {
    it("accepts valid http/https delivery links up to 2048 characters", () => {
      assert.equal(
        isSafeExternalUrl("https://drive.google.com/file/d/abc123/view?usp=sharing"),
        true
      );
      assert.equal(isSafeExternalUrl("http://example.com/files/report.pdf"), true);
      const exactLimit = "https://example.com/" + "a".repeat(2048 - 20);
      assert.equal(exactLimit.length, 2048);
      assert.equal(isSafeExternalUrl(exactLimit), true);
    });

    it("rejects non-http protocols, oversized URLs, and invalid values", () => {
      assert.equal(isSafeExternalUrl("javascript:void(0)"), false);
      assert.equal(isSafeExternalUrl("file:///etc/passwd"), false);
      assert.equal(isSafeExternalUrl("mailto:test@example.com"), false);
      assert.equal(isSafeExternalUrl("data:text/plain,hello"), false);
      assert.equal(isSafeExternalUrl("not-a-url"), false);
      assert.equal(isSafeExternalUrl(""), false);
      assert.equal(isSafeExternalUrl(null), false);
      assert.equal(isSafeExternalUrl("https://example.com/" + "a".repeat(2050)), false);
    });
  });

  describe("isValidOrderStatus", () => {
    it("matches VALID_ORDER_STATUSES strictly", () => {
      assert.equal(VALID_ORDER_STATUSES.length, 3);
      for (const status of VALID_ORDER_STATUSES) {
        assert.equal(isValidOrderStatus(status), true);
      }
      assert.equal(isValidOrderStatus("pending_deposit"), false);
      assert.equal(isValidOrderStatus("CANCELLED"), false);
      assert.equal(isValidOrderStatus(""), false);
      assert.equal(isValidOrderStatus(null), false);
      assert.equal(isValidOrderStatus(1), false);
    });
  });

  describe("normalizeSlug", () => {
    it("creates clean URL-safe slugs for English, Thai, and hostile inputs", () => {
      assert.equal(normalizeSlug("  Excel Models 2026!  "), "excel-models-2026");
      assert.equal(normalizeSlug("บัญชี & การเงิน---ใหม่"), "บัญชี-การเงิน-ใหม่");
      assert.equal(normalizeSlug("---leading-and-trailing---"), "leading-and-trailing");
      assert.equal(normalizeSlug("multiple   spaces\tand\nlines"), "multiple-spaces-and-lines");
      assert.equal(normalizeSlug("<script>alert(1)</script>"), "scriptalert1script");
      assert.equal(normalizeSlug("!!!@@@###"), "");
    });
  });
});
