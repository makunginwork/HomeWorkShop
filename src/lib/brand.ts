export const BRAND = {
  name: "TaskFlow Studio",
  slug: "taskflow-studio",
  tagline: "สตูดิโอจัดการเอกสารธุรกิจ วิเคราะห์ข้อมูลสถิติ และออกแบบสไลด์นำเสนอ",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://home-work-shop.vercel.app"
  ).replace(/\/$/, ""),
  lineUrl: "https://lin.ee/SX2Ndnk",
  hours: "ทุกวัน 09:00 – 22:00 น.",
} as const;

const CATEGORY_DISPLAY_NAMES: Record<string, string> = {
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

export function formatCategoryName(slug: string, rawName: string): string {
  return CATEGORY_DISPLAY_NAMES[slug] || rawName;
}

export function formatPortfolioTitle(title: string): string {
  const cleaned = title.trim().replace(/^\[[^\]]+\]\s*/, "").trim();
  if (cleaned === "การบัญชีการเงิน") {
    return "รายงานวิเคราะห์งบการเงินและอัตราส่วนทางการเงิน (ข้อมูล ก.ล.ต.)";
  }
  return cleaned || title;
}

export function formatReviewDisplay(authorName: string, comment: string): {
  authorName: string;
  comment: string;
} {
  let cleanAuthor = authorName.trim();
  if (cleanAuthor.includes("ป.โท")) {
    cleanAuthor = "ลูกค้า (สายวิเคราะห์ข้อมูล)";
  } else if (cleanAuthor.includes("งานเอกสาร")) {
    cleanAuthor = "ลูกค้า (สายจัดทำเอกสาร)";
  } else if (cleanAuthor.includes("วิศวะ")) {
    cleanAuthor = "ลูกค้า (สายคำนวณ-วิศวกรรม)";
  }

  const cleanComment = comment
    .replace(/อาจารย์ชมว่าทำถูกหมดเลย/g, "ทีมตรวจรับชมว่าทำครบและถูกต้องทั้งหมด")
    .replace(/ช่วยรัน SPSS บทที่ 4/g, "ช่วยวิเคราะห์ข้อมูล SPSS")
    .replace(/จัดหน้าภาคนิพนธ์/g, "จัดหน้ารายงานฉบับสมบูรณ์")
    .replace(/งานด่วนก่อนสอบ/g, "งานด่วนก่อนวันนำเสนอ")
    .replace(/แนะนำเพื่อนมาสั่งต่อแน่นอนครับ/g, "แนะนำทีมอื่นมาใช้บริการต่อแน่นอนครับ");

  return {
    authorName: cleanAuthor,
    comment: cleanComment,
  };
}
