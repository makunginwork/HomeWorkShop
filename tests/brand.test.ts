import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BRAND,
  formatCategoryName,
  formatPortfolioTitle,
  formatReviewDisplay,
} from "../src/lib/brand.ts";

describe("BRAND & Display Sanitizers", () => {
  it("exports professional TaskFlow Studio brand metadata", () => {
    assert.equal(BRAND.name, "TaskFlow Studio");
    assert.equal(BRAND.slug, "taskflow-studio");
    assert.ok(BRAND.lineUrl.startsWith("https://"));
  });

  it("maps legacy category slugs to professional Thai labels", () => {
    assert.equal(
      formatCategoryName("assignments", "legacy-name"),
      "วิเคราะห์โจทย์และสรุปข้อมูลเฉพาะทาง"
    );
    assert.equal(
      formatCategoryName("engineering", "legacy-name"),
      "โมเดลคำนวณและวิศวกรรม"
    );
    assert.equal(
      formatCategoryName("accounting", "การบัญชีและการเงิน"),
      "การบัญชีและวิเคราะห์งบการเงิน"
    );
    assert.equal(
      formatCategoryName("custom-slug", "หมวดหมู่พิเศษ"),
      "หมวดหมู่พิเศษ"
    );
  });

  it("strips bracketed course codes from portfolio titles", () => {
    assert.equal(
      formatPortfolioTitle("[10203105] การบัญชีการเงิน"),
      "รายงานวิเคราะห์งบการเงินและอัตราส่วนทางการเงิน (ข้อมูล ก.ล.ต.)"
    );
    assert.equal(
      formatPortfolioTitle("[FIN-201] โมเดลกระแสเงินสด 5 ปี"),
      "โมเดลกระแสเงินสด 5 ปี"
    );
    assert.equal(
      formatPortfolioTitle("แดชบอร์ดสรุปยอดขายรายไตรมาส"),
      "แดชบอร์ดสรุปยอดขายรายไตรมาส"
    );
  });

  it("sanitizes legacy review copy without mutating normal customer reviews", () => {
    const sanitized1 = formatReviewDisplay(
      "ลูกค้า (งานวิจัย ป.โท)",
      "ช่วยรัน SPSS บทที่ 4 ด่วนมาก"
    );
    assert.equal(sanitized1.authorName, "ลูกค้า (สายวิเคราะห์ข้อมูล)");
    assert.equal(sanitized1.comment, "ช่วยวิเคราะห์ข้อมูล SPSS ด่วนมาก");

    const sanitized2 = formatReviewDisplay(
      "ลูกค้า (สายบัญชี-บริหาร)",
      "อาจารย์ชมว่าทำถูกหมดเลย"
    );
    assert.equal(sanitized2.authorName, "ลูกค้า (สายบัญชี-บริหาร)");
    assert.equal(sanitized2.comment, "ทีมตรวจรับชมว่าทำครบและถูกต้องทั้งหมด");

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
