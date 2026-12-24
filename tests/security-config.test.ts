import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd());
const SRC_DIR = path.join(ROOT, "src");

function walkFiles(dir: string, exts: Set<string>, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, out);
    } else if (exts.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

describe("Security, Integrity & Anti-Clutter Static Contracts", () => {
  it("configures mandatory HTTP security headers in next.config.ts", () => {
    const configContent = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
    assert.ok(configContent.includes("Content-Security-Policy"), "Missing CSP header");
    assert.ok(configContent.includes("X-Content-Type-Options"), "Missing nosniff header");
    assert.ok(configContent.includes("X-Frame-Options"), "Missing X-Frame-Options header");
    assert.ok(configContent.includes("Referrer-Policy"), "Missing Referrer-Policy header");
  });

  it("contains zero academic-integrity red-flag terms anywhere in src/", () => {
    const files = walkFiles(SRC_DIR, new Set([".ts", ".tsx"]));
    const forbidden = /รับทำรายงาน|การบ้าน|รายงานวิชาการ|เอกสารวิชาการ|Academic|แบบฝึกหัด/;
    const hits: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (forbidden.test(content)) {
        hits.push(path.relative(ROOT, file));
      }
    }

    assert.deepEqual(hits, [], `Unexpected academic terms found in: ${hits.join(", ")}`);
  });

  it("contains zero fake archival jargon or AI-slop glow blobs in public UI files", () => {
    const files = walkFiles(SRC_DIR, new Set([".tsx", ".css"])).filter(
      (f) => !f.includes(`${path.sep}admin${path.sep}`) && !f.endsWith("AdminNav.tsx")
    );
    const clutterRe = /\b(?:SPECIMEN|ARCHIVE CATALOGUE|SPEC SHEET|REVIEW SLIP|PLATE\s+0\d|blur-3xl)\b/;
    const hits: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (clutterRe.test(content)) {
        hits.push(path.relative(ROOT, file));
      }
    }

    assert.deepEqual(hits, [], `Clutter/AI-slop markers found in: ${hits.join(", ")}`);
  });

  it("contains zero hardcoded database credentials or secrets in src/", () => {
    const files = walkFiles(SRC_DIR, new Set([".ts", ".tsx"]));
    const secretRe = /postgresql:\/\/[^"'\s]+@|neondb_owner|npg_[A-Za-z0-9]+/;
    const hits: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (secretRe.test(content)) {
        hits.push(path.relative(ROOT, file));
      }
    }

    assert.deepEqual(hits, [], `Potential hardcoded secret found in: ${hits.join(", ")}`);
  });

  it("enforces verifyAdminToken on every /api/admin route handler", () => {
    const adminApiDir = path.join(SRC_DIR, "app", "api", "admin");
    const routeFiles = walkFiles(adminApiDir, new Set([".ts"])).filter((f) =>
      f.endsWith("route.ts")
    );

    assert.ok(routeFiles.length >= 6, "Expected admin API route handlers to exist");

    const unprotected: string[] = [];
    for (const routeFile of routeFiles) {
      const content = fs.readFileSync(routeFile, "utf8");
      if (!content.includes("verifyAdminToken")) {
        unprotected.push(path.relative(ROOT, routeFile));
      }
    }

    assert.deepEqual(
      unprotected,
      [],
      `Admin API route(s) missing verifyAdminToken: ${unprotected.join(", ")}`
    );
  });

  it("never runs destructive --accept-data-loss in build preparation scripts", () => {
    const prepareScript = fs.readFileSync(
      path.join(ROOT, "scripts", "prepare-db.js"),
      "utf8"
    );
    assert.ok(
      !prepareScript.includes("db push --accept-data-loss"),
      "prepare-db.js must not run destructive prisma db push --accept-data-loss during build"
    );
  });
});
