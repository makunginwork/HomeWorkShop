import type { Metadata, Viewport } from "next";
import { Anuphan, JetBrains_Mono } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const anuphan = Anuphan({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FAFAF8",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: `${BRAND.name} | ระบบจัดการงานเอกสารธุรกิจ โมเดล Excel การเงิน วิเคราะห์สถิติ SPSS และสไลด์นำเสนอ`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "บริการจัดทำเอกสารธุรกิจและจัดรูปเล่มมาตรฐาน โมเดล Excel ผูกสูตร งบการเงิน วิเคราะห์ข้อมูลสถิติ SPSS (.sav) และออกแบบสไลด์นำเสนอ ส่งตรงเวลา รักษาความลับข้อมูล 100%",
  keywords: [
    "จัดทำเอกสารธุรกิจ",
    "โมเดล Excel ผูกสูตร",
    "วิเคราะห์สถิติ SPSS",
    "วิเคราะห์งบการเงิน",
    "แผนธุรกิจและการตลาด",
    "ออกแบบสไลด์ Canva",
    BRAND.name,
    BRAND.slug,
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    title: `${BRAND.name} | ระบบจัดการงานเอกสารธุรกิจ โมเดล Excel การเงิน วิเคราะห์สถิติ SPSS และสไลด์นำเสนอ`,
    description:
      "บริการจัดทำเอกสารธุรกิจและจัดรูปเล่มมาตรฐาน โมเดล Excel ผูกสูตร งบการเงิน วิเคราะห์ข้อมูลสถิติ SPSS และออกแบบสไลด์นำเสนอ ส่งตรงเวลา ปลอดภัย เป็นความลับ 100%",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | ระบบจัดการงานเอกสารธุรกิจ โมเดล Excel การเงิน วิเคราะห์สถิติ SPSS`,
    description:
      "บริการจัดทำเอกสารธุรกิจและจัดรูปเล่มมาตรฐาน โมเดล Excel ผูกสูตร งบการเงิน วิเคราะห์ข้อมูลสถิติ SPSS และออกแบบสไลด์นำเสนอ ส่งตรงเวลา ปลอดภัย 100%",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: BRAND.name,
  url: BRAND.siteUrl,
  description:
    "บริการจัดทำเอกสารธุรกิจและจัดรูปเล่มมาตรฐาน โมเดล Excel ผูกสูตร การบัญชีและการเงิน วิเคราะห์ข้อมูลสถิติ SPSS แผนธุรกิจ และออกแบบสไลด์นำเสนอ",
  areaServed: "TH",
  availableLanguage: ["Thai", "English"],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    url: `${BRAND.siteUrl}/contact`,
    availableLanguage: ["Thai"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${anuphan.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-[var(--paper)] text-[var(--ink)] min-h-screen flex flex-col selection:bg-[#18181B] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
