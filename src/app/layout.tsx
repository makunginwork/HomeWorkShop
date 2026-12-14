import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-prompt",
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://home-work-shop.vercel.app"
).replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#2563EB",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "James Workspace | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva ครบวงจร",
    template: "%s | James Workspace",
  },
  description:
    "บริการรับทำงานเอกสารวิชาการ รายงาน Word จัดรูปเล่ม APA, Excel ผูกสูตร งบการเงิน บัญชี วิจัย SPSS (.sav) และสไลด์ Canva ส่งตรงเวลา ปรึกษาประเมินราคาฟรี รักษาความลับ 100%",
  keywords: [
    "รับทำรายงาน",
    "รับทำ Excel",
    "รับทำ SPSS",
    "รับทำบัญชี",
    "รับทำแผนธุรกิจ",
    "รับทำสไลด์ Canva",
    "James Workspace",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: SITE_URL,
    siteName: "James Workspace",
    title: "James Workspace | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva ครบวงจร",
    description:
      "รับทำงานเอกสาร รายงานวิชาการ Excel ผูกสูตร งบการเงิน บัญชี วิจัย SPSS และสไลด์ Canva ส่งตรงเวลา ปลอดภัย เป็นความลับ 100%",
  },
  twitter: {
    card: "summary_large_image",
    title: "James Workspace | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva",
    description:
      "รับทำงานเอกสารวิชาการ Excel ผูกสูตร งบการเงิน บัญชี วิจัย SPSS และสไลด์ Canva ส่งตรงเวลา ปลอดภัย 100%",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "James Workspace",
  url: SITE_URL,
  description:
    "บริการรับทำงานเอกสารวิชาการ Excel ผูกสูตร บัญชีและการเงิน วิเคราะห์สถิติ SPSS แผนธุรกิจ และออกแบบสไลด์ Canva",
  areaServed: "TH",
  availableLanguage: ["Thai", "English"],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    url: `${SITE_URL}/contact`,
    availableLanguage: ["Thai"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={prompt.variable}>
      <body className="font-sans antialiased bg-slate-50 text-slate-900 min-h-screen flex flex-col selection:bg-blue-600 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
