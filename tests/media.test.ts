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

describe("Media URL Resolution & Data URI Parsing (Exhaustive)", () => {
  it("detects data:image/ URLs accurately", () => {
    assert.equal(isDataImageUrl(SAMPLE_PNG_DATA_URI), true);
    assert.equal(isDataImageUrl("data:image/webp;base64,AAAA"), true);
    assert.equal(isDataImageUrl("/uploads/img.png"), false);
    assert.equal(isDataImageUrl("https://example.com/img.png"), false);
    assert.equal(isDataImageUrl(null), false);
    assert.equal(isDataImageUrl(undefined), false);
  });

  it("parses PNG, JPEG, JPG, WebP, and GIF base64 payloads", () => {
    const png = parseDataImageUrl(`  ${SAMPLE_PNG_DATA_URI}  `);
    assert.ok(png);
    assert.equal(png.mimeType, "image/png");
    assert.ok(png.buffer.length > 0);

    const jpg = parseDataImageUrl("data:image/jpg;base64,AAAA");
    assert.ok(jpg);
    assert.equal(jpg.mimeType, "image/jpeg");

    const webp = parseDataImageUrl("data:image/webp;base64,UklGRh4AAABXRUJQ");
    assert.ok(webp);
    assert.equal(webp.mimeType, "image/webp");

    const gif = parseDataImageUrl("data:image/gif;base64,R0lGODlhAQABAIAAAA==");
    assert.ok(gif);
    assert.equal(gif.mimeType, "image/gif");
  });

  it("rejects SVG, HTML, malformed base64, and non-data URLs", () => {
    assert.equal(
      parseDataImageUrl("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="),
      null
    );
    assert.equal(
      parseDataImageUrl("data:text/html;base64,PHNjcmlwdD48L3NjcmlwdD4="),
      null
    );
    assert.equal(parseDataImageUrl("data:image/png;base64,"), null);
    assert.equal(parseDataImageUrl("data:image/png;base64,!!!not-base64!!!"), null);
    assert.equal(parseDataImageUrl("https://example.com/a.png"), null);
  });

  it("resolves portfolio/post Base64 URLs into cacheable /api/media endpoints", () => {
    const updatedAtDate = new Date("2026-12-24T00:00:00.000Z");
    const updatedAtIso = "2026-12-24T00:00:00.000Z";

    assert.equal(
      resolvePortfolioCoverUrl("port-1", SAMPLE_PNG_DATA_URI, updatedAtDate),
      `/api/media/portfolio/port-1?v=${updatedAtDate.getTime()}`
    );
    assert.equal(
      resolvePortfolioCoverUrl("port-1", SAMPLE_PNG_DATA_URI, updatedAtIso),
      `/api/media/portfolio/port-1?v=${updatedAtDate.getTime()}`
    );
    assert.equal(
      resolvePortfolioCoverUrl("port-1", SAMPLE_PNG_DATA_URI, "invalid-date"),
      "/api/media/portfolio/port-1"
    );
    assert.equal(
      resolvePortfolioCoverUrl("port-1", SAMPLE_PNG_DATA_URI),
      "/api/media/portfolio/port-1"
    );
    assert.equal(
      resolvePortfolioCoverUrl("port-1", "/uploads/cover.png", updatedAtDate),
      "/uploads/cover.png"
    );
    assert.equal(resolvePortfolioCoverUrl("port-1", null, updatedAtDate), null);

    assert.equal(
      resolvePortfolioImageUrl("img-9", SAMPLE_PNG_DATA_URI),
      "/api/media/portfolio-image/img-9"
    );
    assert.equal(
      resolvePortfolioImageUrl("img-9", "https://cdn.example.com/img.png"),
      "https://cdn.example.com/img.png"
    );
    assert.equal(resolvePortfolioImageUrl("img-9", null), "");

    assert.equal(
      resolvePostCoverUrl("post-7", SAMPLE_PNG_DATA_URI, updatedAtDate),
      `/api/media/post/post-7?v=${updatedAtDate.getTime()}`
    );
    assert.equal(resolvePostCoverUrl("post-7", undefined), null);
  });
});
