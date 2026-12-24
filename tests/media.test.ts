import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isDataImageUrl,
  parseDataImageUrl,
  resolvePortfolioCoverUrl,
  resolvePortfolioImageUrl,
  resolvePostCoverUrl,
} from "../src/lib/media.ts";

const SAMPLE_PNG_DATA_URI =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("Media URL Resolution & Data URI Parsing", () => {
  it("detects and parses valid bitmap data URIs", () => {
    assert.equal(isDataImageUrl(SAMPLE_PNG_DATA_URI), true);
    assert.equal(isDataImageUrl("/uploads/img.png"), false);
    assert.equal(isDataImageUrl(null), false);

    const parsed = parseDataImageUrl(SAMPLE_PNG_DATA_URI);
    assert.ok(parsed);
    assert.equal(parsed.mimeType, "image/png");
    assert.ok(parsed.buffer.length > 0);
  });

  it("normalizes image/jpg mime type and rejects SVG/invalid data URIs", () => {
    const jpg = parseDataImageUrl("data:image/jpg;base64,AAAA");
    assert.ok(jpg);
    assert.equal(jpg.mimeType, "image/jpeg");

    assert.equal(
      parseDataImageUrl("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="),
      null
    );
    assert.equal(parseDataImageUrl("https://example.com/a.png"), null);
  });

  it("converts inline Base64 images to cacheable /api/media endpoints with version query", () => {
    const updatedAt = new Date("2026-12-24T00:00:00.000Z");

    assert.equal(
      resolvePortfolioCoverUrl("port-1", SAMPLE_PNG_DATA_URI, updatedAt),
      `/api/media/portfolio/port-1?v=${updatedAt.getTime()}`
    );
    assert.equal(
      resolvePortfolioCoverUrl("port-1", "/uploads/cover.png", updatedAt),
      "/uploads/cover.png"
    );
    assert.equal(resolvePortfolioCoverUrl("port-1", null, updatedAt), null);

    assert.equal(
      resolvePortfolioImageUrl("img-9", SAMPLE_PNG_DATA_URI),
      "/api/media/portfolio-image/img-9"
    );
    assert.equal(resolvePortfolioImageUrl("img-9", null), "");

    assert.equal(
      resolvePostCoverUrl("post-7", SAMPLE_PNG_DATA_URI, updatedAt),
      `/api/media/post/post-7?v=${updatedAt.getTime()}`
    );
  });
});
