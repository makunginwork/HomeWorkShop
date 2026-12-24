import Link from "next/link";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import {
  BRAND,
  formatCategoryName,
  formatPortfolioTitle,
} from "@/lib/brand";
import {
  resolvePortfolioCoverUrl,
  resolvePortfolioImageUrl,
} from "@/lib/media";
import PortfolioGallery, {
  type PortfolioGalleryItem,
} from "@/components/PortfolioGallery";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRightIcon, LineIcon } from "@/components/Icons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "ตัวอย่างผลงานจริง",
  description: `รวมตัวอย่างผลงานจริงจาก ${BRAND.name} — โมเดล Excel ผูกสูตร, วิเคราะห์งบการเงิน, แผนธุรกิจ, สถิติ SPSS, จัดรูปเล่มเอกสาร และสไลด์นำเสนอ`,
};

async function getPortfolioPageData() {
  return Promise.all([
    prisma.portfolio.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { portfolios: { where: { published: true } } } },
      },
    }),
  ]);
}

export default async function PortfolioPage() {
  let portfolios: Awaited<ReturnType<typeof getPortfolioPageData>>[0] = [];
  let categories: Awaited<ReturnType<typeof getPortfolioPageData>>[1] = [];

  try {
    [portfolios, categories] = await getPortfolioPageData();
  } catch {
    // DB unavailable
  }

  const formattedPortfolios: PortfolioGalleryItem[] = portfolios.map((p) => ({
    ...p,
    title: formatPortfolioTitle(p.title),
    category: {
      slug: p.category.slug,
      name: formatCategoryName(p.category.slug, p.category.name),
    },
    imageUrl: resolvePortfolioCoverUrl(p.id, p.imageUrl, p.updatedAt),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    images: p.images.map((img) => ({
      ...img,
      imageUrl: resolvePortfolioImageUrl(img.id, img.imageUrl),
      createdAt: img.createdAt.toISOString(),
    })),
  }));

  const otherCategories = categories.filter((c) => c._count.portfolios === 0);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Clean Header */}
      <section className="bg-[var(--sheet)] border-b border-[var(--rule)] py-12 sm:py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
              ตัวอย่างผลงานจริง
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
              คลิกที่ชิ้นงานเพื่อเปิดดูภาพตัวอย่างทุกหน้าและซูมตรวจความละเอียดได้ทันที ทุกชิ้นงานปกปิดข้อมูลส่วนบุคคลของลูกค้า 100%
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition shrink-0 self-start md:self-auto"
          >
            <LineIcon className="w-4 h-4" />
            <span>ส่งโจทย์ประเมินราคาฟรี</span>
          </Link>
        </div>
      </section>

      {/* Main Gallery: Real Works First */}
      <section className="py-12 sm:py-14 px-4 sm:px-6 flex-1">
        <div className="max-w-6xl mx-auto space-y-14">
          <PortfolioGallery
            portfolios={formattedPortfolios}
            showCategoryFilter
          />

          {/* Compact List of Additional Services Without Public Photos Yet */}
          {otherCategories.length > 0 && (
            <div className="pt-10 border-t border-[var(--rule)] space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-bold text-[var(--ink)]">
                  หมวดบริการอื่นๆ ที่รับจัดทำ
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
                  งานส่วนใหญ่เก็บรักษาเป็นความลับลูกค้า — เลือกหมวดที่สนใจเพื่อทักสอบถามหรือขอดูแนวทางงานทาง LINE ได้เลย
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {otherCategories.map((cat) => {
                  const label = formatCategoryName(cat.slug, cat.name);
                  return (
                    <Link
                      key={cat.id}
                      href={`/contact?category=${encodeURIComponent(label)}`}
                      className="inline-flex items-center gap-2 bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] border border-[var(--rule)] hover:border-[var(--rule-strong)] text-[var(--ink)] text-xs sm:text-sm font-medium px-4 py-2.5 rounded-lg transition"
                    >
                      <span>{label}</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 text-[var(--ink-faint)]" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
