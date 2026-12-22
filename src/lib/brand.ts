export const BRAND = {
  name: "Study & Task Hub",
  slug: "study-and-task-hub",
  tagline: "สตูดิโอเอกสารวิชาการและวิเคราะห์ข้อมูล",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://home-work-shop.vercel.app").replace(/\/$/, ""),
  lineUrl: "https://lin.ee/SX2Ndnk",
  hours: "ทุกวัน 09:00 – 22:00 น.",
} as const;
