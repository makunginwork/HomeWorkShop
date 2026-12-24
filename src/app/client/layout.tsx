import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "เช็คสถานะงาน & ดาวน์โหลดไฟล์",
  description: `ตรวจสอบความคืบหน้าคิวงานและรับลิงก์ดาวน์โหลดไฟล์งานจาก ${BRAND.name} ด้วยรหัสงานหรือเบอร์โทรศัพท์`,
};

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
