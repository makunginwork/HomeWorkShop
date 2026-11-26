import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

// ตั้งค่าฟอนต์ Prompt รองรับภาษาไทยและอังกฤษ
const prompt = Prompt({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-prompt",
});

// ตั้งค่า SEO และชื่อแท็บเบราว์เซอร์
export const metadata: Metadata = {
  title: {
    default: "James Workspace | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva ครบวงจร",
    template: "%s | James Workspace",
  },
  description:
    "รับทำการบ้าน รายงานวิชาการ Excel ผูกสูตร งบการเงิน บัญชี วิจัย SPSS และสไลด์ Canva ส่งตรงเวลา ปลอดภัย เป็นความลับ 100%",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        className={`${prompt.variable} font-sans antialiased bg-gray-50 text-gray-900 min-h-screen flex flex-col`}
      >
        {children}
      </body>
    </html>
  );
}
