import Link from "next/link";
import { notFound } from "next/navigation";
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
import PortfolioGallery from "@/components/PortfolioGallery";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LineIcon } from "@/components/Icons";

export const revalidate = 3600;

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

  const label = formatCategoryName(slug, category.name);
  return {
    title: `ผลงาน ${label}`,
    description: `ตัวอย่างผลงานหมวด ${label} โดย ${BRAND.name}`,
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

  const displayName = formatCategoryName(slug, category.name);

  const formattedPortfolios = category.portfolios.map((p) => ({
    ...p,
    title: formatPortfolioTitle(p.title),
    imageUrl: resolvePortfolioCoverUrl(p.id, p.imageUrl, p.updatedAt),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    category: { name: displayName, slug },
    images: p.images.map((img) => ({
      ...img,
      imageUrl: resolvePortfolioImageUrl(img.id, img.imageUrl),
      createdAt: img.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Clean Category Header */}
      <section className="bg-[var(--sheet)] border-b border-[var(--rule)] py-10 sm:py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-4">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition"
          >
            <span>&larr; กลับไปหน้าตัวอย่างผลงานทั้งหมด</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
                {displayName}
              </h1>
              <p className="text-sm text-[var(--ink-muted)]">
                {category.portfolios.length > 0
                  ? `${category.portfolios.length} ตัวอย่างผลงาน · คลิกที่ภาพเพื่อเปิดดูสไลด์ทุกหน้า`
                  : "ตัวอย่างผลงานในหมวดนี้เก็บรักษาเป็นความลับลูกค้า สามารถทัก LINE สอบถามแนวทางงานได้ทันที"}
              </p>
            </div>

            <Link
              href={`/contact?category=${encodeURIComponent(displayName)}`}
              className="inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition shrink-0 self-start md:self-auto"
            >
              <LineIcon className="w-4 h-4" />
              <span>สั่งทำงานหมวดนี้ทาง LINE</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Category Switcher */}
      {allCategories.length > 1 && (
        <section className="bg-[var(--paper)] border-b border-[var(--rule)] py-3 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            {allCategories.map((c) => {
              const active = c.slug === slug;
              const label = formatCategoryName(c.slug, c.name);
              return (
                <Link
                  key={c.id}
                  href={`/portfolio/${c.slug}`}
                  className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition inline-flex items-center gap-1.5 font-medium ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--rule)]"
                  }`}
                >
                  <span>{label}</span>
                  {c._count.portfolios > 0 && (
                    <span
                      className={`font-ledger text-[10px] px-1.5 py-0.5 rounded-full ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[var(--paper-subtle)] text-[var(--ink)]"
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
      <section className="py-10 sm:py-14 px-4 sm:px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          <PortfolioGallery
            portfolios={formattedPortfolios}
            categoryName={displayName}
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}
