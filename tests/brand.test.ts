import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BRAND,
  formatCategoryName,
  formatPortfolioTitle,
  formatReviewDisplay,
} from "../src/lib/brand.ts";

describe("BRAND & Display Sanitizers (Exhaustive)", () => {
  it("exports professional TaskFlow Studio brand metadata", () => {
    assert.equal(BRAND.name, "TaskFlow Studio");
    assert.equal(BRAND.slug, "taskflow-studio");
    assert.ok(BRAND.tagline.length > 10);
    assert.ok(BRAND.lineUrl.startsWith("https://"));
    assert.ok(!BRAND.siteUrl.endsWith("/"));
    assert.ok(BRAND.hours.includes("09:00"));
  });

  it("maps all 9 known category slugs to professional Thai labels", () => {
    const expected: Record<string, string> = {
      "excel-models": "โมเดลคำนวณและตาราง Excel",
      accounting: "การบัญชีและวิเคราะห์งบการเงิน",
      "business-plan": "แผนธุรกิจและการตลาด",
      "spss-research": "วิเคราะห์สถิติและข้อมูล SPSS",
      reports: "จัดทำเอกสารและรูปเล่มมาตรฐาน",
      presentation: "ออกแบบสไลด์ Canva & PowerPoint",
      engineering: "โมเดลคำนวณและวิศวกรรม",
      law: "สรุปกฎหมายธุรกิจและการบัญชี",
      assignments: "วิเคราะห์โจทย์และสรุปข้อมูลเฉพาะทาง",
    };

    for (const [slug, label] of Object.entries(expected)) {
      assert.equal(formatCategoryName(slug, "raw-fallback"), label);
    }
  });

  it("falls back to raw category name for unknown or custom slugs", () => {
    assert.equal(formatCategoryName("custom-bi", "Power BI Dashboard"), "Power BI Dashboard");
    assert.equal(formatCategoryName("", "ทั่วไป"), "ทั่วไป");
  });

  it("strips leading bracketed codes from portfolio titles cleanly", () => {
    assert.equal(
      formatPortfolioTitle("[10203105] การบัญชีการเงิน"),
      "รายงานวิเคราะห์งบการเงินและอัตราส่วนทางการเงิน (ข้อมูล ก.ล.ต.)"
    );
    assert.equal(
      formatPortfolioTitle("[FIN-201] โมเดลกระแสเงินสด 5 ปี"),
      "โมเดลกระแสเงินสด 5 ปี"
    );
    assert.equal(
      formatPortfolioTitle("   [ABC]   รายงานสรุปประจำปี"),
      "รายงานสรุปประจำปี"
    );
    assert.equal(
      formatPortfolioTitle("แดชบอร์ดสรุปยอดขายรายไตรมาส"),
      "แดชบอร์ดสรุปยอดขายรายไตรมาส"
    );
    assert.equal(formatPortfolioTitle("[ONLY-TAG]"), "[ONLY-TAG]");
  });

  it("sanitizes all legacy review author & comment patterns", () => {
    const r1 = formatReviewDisplay(
      "ลูกค้า (งานวิจัย ป.โท)",
      "ช่วยรัน SPSS บทที่ 4 ด่วนมาก"
    );
    assert.equal(r1.authorName, "ลูกค้า (สายวิเคราะห์ข้อมูล)");
    assert.equal(r1.comment, "ช่วยวิเคราะห์ข้อมูล SPSS ด่วนมาก");

    const r2 = formatReviewDisplay(
      "ลูกค้า (งานเอกสาร)",
      "จัดหน้าภาคนิพนธ์เนี๊ยบมาก แนะนำเพื่อนมาสั่งต่อแน่นอนครับ"
    );
    assert.equal(r2.authorName, "ลูกค้า (สายจัดทำเอกสาร)");
    assert.equal(
      r2.comment,
      "จัดหน้ารายงานฉบับสมบูรณ์เนี๊ยบมาก แนะนำทีมอื่นมาใช้บริการต่อแน่นอนครับ"
    );

    const r3 = formatReviewDisplay(
      "ลูกค้า (สายคำนวณ-วิศวะ)",
      "งานด่วนก่อนสอบ แอดมินตอบไวมาก"
    );
    assert.equal(r3.authorName, "ลูกค้า (สายคำนวณ-วิศวกรรม)");
    assert.equal(r3.comment, "งานด่วนก่อนวันนำเสนอ แอดมินตอบไวมาก");

    const r4 = formatReviewDisplay(
      "ลูกค้า (สายบัญชี-บริหาร)",
      "อาจารย์ชมว่าทำถูกหมดเลย"
    );
    assert.equal(r4.comment, "ทีมตรวจรับชมว่าทำครบและถูกต้องทั้งหมด");
  });

  it("preserves normal customer reviews untouched", () => {
    const normal = formatReviewDisplay(
      "คุณต้น ฝ่ายการเงิน",
      "ไฟล์ Excel ผูกสูตรเรียบร้อย ใช้งานต่อได้ทันทีครับ"
    );
    assert.equal(normal.authorName, "คุณต้น ฝ่ายการเงิน");
    assert.equal(
      normal.comment,
      "ไฟล์ Excel ผูกสูตรเรียบร้อย ใช้งานต่อได้ทันทีครับ"
    );
  });
});
