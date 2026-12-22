import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { resolvePortfolioCoverUrl, resolvePortfolioImageUrl } from "@/lib/media";
import PortfolioGallery from "@/components/PortfolioGallery";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LineIcon } from "@/components/Icons";

export const revalidate = 3600;

const CATEGORY_CODES: Record<string, string> = {
  "excel-models": "XLSX",
  accounting: "ACC",
  "business-plan": "BMC",
  "spss-research": "SPSS",
  reports: "DOCX",
  presentation: "DECK",
  engineering: "ENG",
  law: "LAW",
  assignments: "TASK",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true },
  });

  if (!category) return { title: "ไม่พบประเภทงาน" };

  return {
    title: `ผลงาน ${category.name}`,
    description: `ตัวอย่างผลงานประเภท ${category.name} — ผลงานจริงคุณภาพสูงโดย ${BRAND.name}`,
  };
}

async function getCategoryData(slug: string) {
  try {
    const [category, allCategories] = await Promise.all([
      prisma.category.findUnique({
        where: { slug },
        include: {
          portfolios: {
            where: { published: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
            include: {
              images: {
                orderBy: { sortOrder: "asc" },
              },
            },
          },
        },
      }),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          icon: true,
          _count: { select: { portfolios: { where: { published: true } } } },
        },
      }),
    ]);

    return { category, allCategories };
  } catch {
    return { category: null, allCategories: [] };
  }
}

export default async function CategoryPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { category, allCategories } = await getCategoryData(slug);

  if (!category) {
    notFound();
  }

  const activeIdx = allCategories.findIndex((c) => c.slug === slug);
  const categoryIndex = String(activeIdx >= 0 ? activeIdx + 1 : 1).padStart(2, "0");
  const categoryCode = CATEGORY_CODES[slug] || "WORK";

  const formattedPortfolios = category.portfolios.map((p) => ({
    ...p,
    imageUrl: resolvePortfolioCoverUrl(p.id, p.imageUrl, p.updatedAt),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    images: p.images.map((img) => ({
      ...img,
      imageUrl: resolvePortfolioImageUrl(img.id, img.imageUrl),
      createdAt: img.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Archive Category Header (Left-Aligned) */}
      <section className="border-b border-[var(--rule-strong)] py-10 sm:py-14 px-6">
        <div className="max-w-6xl mx-auto space-y-5">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 font-ledger text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] transition"
          >
            <span>&larr; กลับไปยังคลังผลงานทั้งหมด</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
                หมวดที่ {categoryIndex} / {categoryCode}
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--ink)] tracking-tight leading-tight">
                {category.name.startsWith("งาน") ? category.name : `งาน${category.name}`}
              </h1>
              <p className="text-[var(--ink-muted)] text-sm sm:text-base max-w-2xl">
                {category.portfolios.length > 0
                  ? `${category.portfolios.length} ผลงานตัวอย่าง · คลิกที่แผ่นงานเพื่อเปิดตรวจดูภาพขยายและสไลด์ทุกหน้า`
                  : "ตัวอย่างผลงานที่ส่งมอบจริง ปกปิดข้อมูลส่วนบุคคลของลูกค้า 100%"}
              </p>
            </div>

            <div className="font-ledger text-xs text-[var(--ink-faint)] border-t md:border-t-0 md:border-l border-[var(--rule)] pt-3 md:pt-0 md:pl-6 shrink-0">
              <span className="text-2xl font-semibold text-[var(--ink)] block">
                {String(category.portfolios.length).padStart(2, "0")}
              </span>
              <span>รายการในแฟ้ม</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Switcher (Zero Emojis) */}
      {allCategories.length > 1 && (
        <section className="bg-[var(--sheet)] border-b border-[var(--rule)] py-3 px-4 sm:px-6 sticky top-16 z-30">
          <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            {allCategories.map((c, idx) => {
              const active = c.slug === slug;
              const num = String(idx + 1).padStart(2, "0");
              return (
                <Link
                  key={c.id}
                  href={`/portfolio/${c.slug}`}
                  className={`px-3 py-1.5 rounded-[3px] whitespace-nowrap transition inline-flex items-center gap-2 font-medium border ${
                    active
                      ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                      : "bg-[var(--paper)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] border-[var(--rule)]"
                  }`}
                >
                  <span
                    className={`font-ledger text-[10px] ${
                      active ? "text-[var(--paper)]/70" : "text-[var(--ink-faint)]"
                    }`}
                  >
                    {num}
                  </span>
                  <span>{c.name}</span>
                  {c._count.portfolios > 0 && (
                    <span
                      className={`font-ledger text-[10px] px-1.5 py-0.5 rounded-[2px] ${
                        active
                          ? "bg-white/15 text-[var(--paper)]"
                          : "bg-[var(--paper-subtle)] text-[var(--ink-muted)]"
                      }`}
                    >
                      {c._count.portfolios}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Gallery */}
      <section className="py-10 sm:py-14 px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          <PortfolioGallery
            portfolios={formattedPortfolios}
            categoryName={category.name}
            categoryCode={categoryCode}
            categoryIndex={categoryIndex}
          />
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="py-12 px-6 bg-[var(--paper-subtle)] border-t border-[var(--rule-strong)]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
              COMMISSION / {categoryCode}
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--ink)]">
              สนใจสั่งทำงานในหมวด {category.name}?
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              ส่งโจทย์หรือรายละเอียดมาประเมินราคาฟรีก่อนเริ่มงานได้เลยครับ
            </p>
          </div>
          <Link
            href={`/contact?category=${encodeURIComponent(category.name)}`}
            className="inline-flex items-center justify-center gap-2.5 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-6 py-3 rounded-[3px] text-sm transition shrink-0 self-start md:self-auto"
          >
            <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
            <span>ทักไลน์สั่งงานหมวดนี้</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
