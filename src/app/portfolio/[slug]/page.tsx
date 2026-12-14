import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePortfolioCoverUrl, resolvePortfolioImageUrl } from "@/lib/media";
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

  return {
    title: `ผลงาน ${category.name}`,
    description: `ตัวอย่างผลงานประเภท ${category.name} — ผลงานจริงคุณภาพสูงโดย James Workspace`,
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
    <div className="min-h-screen bg-slate-50/40 flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white border-b border-slate-200/70 py-12 sm:py-14 px-6">
        <div className="absolute inset-0 bg-grid-slate pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center space-y-3.5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-xs text-4xl mx-auto">
            {category.icon || "📁"}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {category.name.startsWith("งาน") ? category.name : `งาน${category.name}`}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            {category.portfolios.length > 0
              ? `${category.portfolios.length} ผลงานตัวอย่าง · คลิกที่การ์ดเพื่อเปิดดูภาพขยายและสไลด์ทุกหน้า`
              : "ตัวอย่างผลงานที่ส่งมอบจริง ปลอดภัย ไร้ข้อมูลส่วนบุคคล"}
          </p>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-semibold transition hover:underline"
          >
            ← กลับไปดูหมวดหมู่งานทั้งหมด
          </Link>
        </div>
      </section>

      {/* Quick Category Switcher */}
      {allCategories.length > 1 && (
        <section className="bg-white border-b border-slate-200/70 py-3 px-4 sm:px-6 sticky top-16 z-30">
          <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            {allCategories.map((c) => {
              const active = c.slug === slug;
              return (
                <Link
                  key={c.id}
                  href={`/portfolio/${c.slug}`}
                  className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition flex items-center gap-1.5 font-medium border ${
                    active
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>{c.icon || "📁"}</span>
                  <span>{c.name}</span>
                  {c._count.portfolios > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                        active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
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
      <section className="py-10 sm:py-12 px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          <PortfolioGallery
            portfolios={formattedPortfolios}
            categoryName={category.name}
            categoryIcon={category.icon}
          />
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-6 bg-white border-t border-slate-200/70">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            สนใจสั่งทำงานในหมวด {category.name}?
          </h2>
          <p className="text-sm text-slate-500">
            ส่งโจทย์หรือรายละเอียดมาประเมินราคาฟรีก่อนเริ่มงานได้เลยครับ
          </p>
          <Link
            href={`/contact?category=${encodeURIComponent(category.name)}`}
            className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold px-7 py-3 rounded-xl text-sm transition shadow-sm"
          >
            <LineIcon className="w-4 h-4" />
            <span>ทักไลน์สั่งงานหมวดนี้</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
