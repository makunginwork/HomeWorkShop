#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
"use strict";

/**
 * audit-ai-slop.js
 * Standalone CLI scanner that detects common AI-generated UI clichés in
 * .tsx, .jsx, and .css files.
 *
 * Usage:
 *   node audit-ai-slop.js <dir> [--public-only]
 *
 * Exit codes:
 *   0 - No violations found
 *   1 - One or more AI-slop violations found (or invalid usage)
 */

const fs = require("fs");
const path = require("path");

const TARGET_EXTENSIONS = new Set([".tsx", ".jsx", ".css"]);
const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  "dist",
  "build",
  "out",
  ".git",
  "coverage",
]);

// Typographic symbols that Unicode classifies as Extended_Pictographic
// but are legitimate punctuation, arrows, or legal marks in editorial UI.
const ALLOWED_TYPOGRAPHIC_SYMBOLS = new Set([
  "\u00A9", // ©
  "\u00AE", // ®
  "\u2122", // ™
  "\u2139", // ℹ
  "\u2194", // ↔
  "\u2195", // ↕
  "\u2196", // ↖
  "\u2197", // ↗
  "\u2198", // ↘
  "\u2199", // ↙
  "\u21A9", // ↩
  "\u21AA", // ↪
  "\u25AA", // ▪
  "\u25AB", // ▫
  "\u25B6", // ▶
  "\u25C0", // ◀
]);

const EXTENDED_PICTOGRAPHIC_RE = /\p{Extended_Pictographic}/gu;

const GRADIENT_HEADING_RE =
  /(?:bg-clip-text[^\n"']*text-transparent|text-transparent[^\n"']*bg-clip-text|-webkit-background-clip:\s*text)/;

const BLUR_GLOW_RE = /\bblur-3xl\b/;

const SAAS_GRADIENT_RE =
  /(?:from-blue-600[^\n"']*indigo|via-indigo-|via-purple-|from-indigo-[456]00[^\n"']*to-purple-|from-violet-[456]00[^\n"']*to-purple-)/;

const FAKE_SAAS_KICKER_RE =
  /\b(?:WHY CHOOSE US|SIMPLE WORKFLOW|FEATURED SHOWCASE|SERVICES (?:&|&amp;) CATEGORIES|ORDER BRIEF HELPER|KNOWLEDGE (?:&|&amp;) GUIDES)\b/i;

function printUsage() {
  console.log("Usage: node audit-ai-slop.js <dir> [--public-only]");
  console.log("");
  console.log("Options:");
  console.log(
    "  --public-only   Skip internal admin routes/components (e.g., /admin/, AdminNav)"
  );
  console.log("  -h, --help      Show this help message");
}

function parseArgs(argv) {
  let targetDir = null;
  let publicOnly = false;

  for (const arg of argv) {
    if (arg === "-h" || arg === "--help") {
      printUsage();
      process.exit(0);
    } else if (arg === "--public-only") {
      publicOnly = true;
    } else if (!arg.startsWith("-") && !targetDir) {
      targetDir = arg;
    } else {
      console.error(`Unknown argument: ${arg}`);
      printUsage();
      process.exit(1);
    }
  }

  if (!targetDir) {
    console.error("Error: Target directory is required.");
    printUsage();
    process.exit(1);
  }

  return { targetDir: path.resolve(targetDir), publicOnly };
}

function isAdminPath(normalizedRelPath) {
  return (
    /(?:^|\/)admin(?:\/|$)/i.test(normalizedRelPath) ||
    /(?:^|\/)AdminNav\.[jt]sx?$/i.test(normalizedRelPath)
  );
}

function collectFiles(dir, rootDir, publicOnly, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      collectFiles(fullPath, rootDir, publicOnly, results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (!TARGET_EXTENSIONS.has(ext)) continue;
      const relPath = path.relative(rootDir, fullPath).split(path.sep).join("/");
      if (publicOnly && isAdminPath(relPath)) continue;
      results.push({ fullPath, relPath, ext });
    }
  }
  return results;
}

function isPureCommentLine(trimmedLine) {
  return (
    trimmedLine.startsWith("//") ||
    trimmedLine.startsWith("/*") ||
    trimmedLine.startsWith("*") ||
    trimmedLine.startsWith("*/") ||
    trimmedLine.startsWith("{/*")
  );
}

function findDisallowedEmojis(line) {
  const matches = line.match(EXTENDED_PICTOGRAPHIC_RE);
  if (!matches) return [];
  return matches.filter((ch) => !ALLOWED_TYPOGRAPHIC_SYMBOLS.has(ch));
}

function scanFile({ fullPath, relPath, ext }) {
  const content = fs.readFileSync(fullPath, "utf8");
  const lines = content.split(/\r?\n/);
  const violations = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const lineNum = i + 1;

    if (!trimmed) continue;

    if (GRADIENT_HEADING_RE.test(line)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "gradient-text-heading",
        snippet: trimmed.slice(0, 120),
      });
    }

    if (BLUR_GLOW_RE.test(line)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "blur-glow-blob",
        snippet: trimmed.slice(0, 120),
      });
    }

    if (SAAS_GRADIENT_RE.test(line)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "saas-indigo-purple-gradient",
        snippet: trimmed.slice(0, 120),
      });
    }

    if (FAKE_SAAS_KICKER_RE.test(line)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "fake-saas-kicker",
        snippet: trimmed.slice(0, 120),
      });
    }

    if ((ext === ".tsx" || ext === ".jsx") && !isPureCommentLine(trimmed)) {
      // Strip trailing inline // comments before checking for UI emojis
      const codePart = line.replace(/\s\/\/.*$/, "");
      const emojis = findDisallowedEmojis(codePart);
      if (emojis.length > 0) {
        violations.push({
          file: relPath,
          line: lineNum,
          rule: `ui-emoji (${Array.from(new Set(emojis)).join(" ")})`,
          snippet: trimmed.slice(0, 120),
        });
      }
    }
  }

  return violations;
}

function main() {
  const { targetDir, publicOnly } = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
    console.error(`Error: Directory not found: ${targetDir}`);
    process.exit(1);
  }

  const files = collectFiles(targetDir, targetDir, publicOnly);
  const allViolations = [];

  for (const fileInfo of files) {
    const fileViolations = scanFile(fileInfo);
    allViolations.push(...fileViolations);
  }

  const mode = publicOnly ? "public-only" : "all";
  console.log(
    `Anti-AI Slop Audit (${mode}): scanned ${files.length} file(s) in ${targetDir}`
  );

  if (allViolations.length === 0) {
    console.log("PASS: 0 AI-slop violations found.");
    process.exit(0);
  }

  const affectedFiles = new Set(allViolations.map((v) => v.file));
  for (const v of allViolations) {
    console.log(`${v.file}:${v.line} [${v.rule}] ${v.snippet}`);
  }
  console.log(
    `\nFAIL: ${allViolations.length} AI-slop violation(s) found across ${affectedFiles.size} file(s).`
  );
  process.exit(1);
}

main();
