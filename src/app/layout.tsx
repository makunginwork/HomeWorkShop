import type { Metadata, Viewport } from "next";
import { Anuphan, Noto_Serif_Thai, JetBrains_Mono } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const anuphan = Anuphan({
  weight: ["400", "500", "600"],
  subsets: ["thai", "latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  weight: ["600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: `${BRAND.name} | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva ครบวงจร`,
    template: `%s | ${BRAND.name}`,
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
    title: `${BRAND.name} | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva ครบวงจร`,
    description:
      "รับทำงานเอกสาร รายงานวิชาการ Excel ผูกสูตร งบการเงิน บัญชี วิจัย SPSS และสไลด์ Canva ส่งตรงเวลา ปลอดภัย เป็นความลับ 100%",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | รับทำรายงาน Excel บัญชี SPSS สไลด์ Canva`,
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
  name: BRAND.name,
  url: BRAND.siteUrl,
  description:
    "บริการรับทำงานเอกสารวิชาการ Excel ผูกสูตร บัญชีและการเงิน วิเคราะห์สถิติ SPSS แผนธุรกิจ และออกแบบสไลด์ Canva",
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
      className={`${anuphan.variable} ${notoSerifThai.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-[var(--paper)] text-[var(--ink)] min-h-screen flex flex-col selection:bg-[#161615] selection:text-[#F7F5F0]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
