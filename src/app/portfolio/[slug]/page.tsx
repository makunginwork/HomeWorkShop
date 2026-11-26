import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import PortfolioGallery from "@/components/PortfolioGallery";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// ISR: แคชหน้าหมวดหมู่บน Edge CDN โหลดไว 0.05 วินาที
export const revalidate = 3600;

// Dynamic SEO Metadata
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
    description: `ตัวอย่างผลงานประเภท ${category.name} — James Workspace`,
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
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    images: p.images.map((img) => ({
      ...img,
      createdAt: img.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-14 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          {category.icon && <p className="text-5xl">{category.icon}</p>}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            {category.name.startsWith("งาน") ? category.name : `งาน${category.name}`}
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            {category.portfolios.length > 0
              ? `${category.portfolios.length} ผลงานตัวอย่าง · คลิกที่การ์ดเพื่อดูรูปภาพขยายและรายละเอียด`
              : "ตัวอย่างผลงานที่ส่งมอบจริง ปลอดภัย ไร้ข้อมูลส่วนบุคคล"}
          </p>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition hover:underline"
          >
            ← ดูหมวดหมู่งานทั้งหมด
          </Link>
        </div>
      </section>

      {/* Quick Category Switcher */}
      {allCategories.length > 1 && (
        <section className="bg-white border-b border-gray-100 py-3 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {allCategories.map((c) => {
              const active = c.slug === slug;
              return (
                <Link
                  key={c.id}
                  href={`/portfolio/${c.slug}`}
                  className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition flex items-center gap-1.5 font-medium border ${
                    active
                      ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                      : "bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200"
                  }`}
                >
                  <span>{c.icon || "📁"}</span>
                  <span>{c.name}</span>
                  {c._count.portfolios > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        active ? "bg-white/20 text-white" : "bg-gray-200 text-gray-600"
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

      {/* Interactive Portfolio Grid & Lightbox */}
      <section className="py-12 px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          <PortfolioGallery
            portfolios={formattedPortfolios}
            categoryName={category.name}
            categoryIcon={category.icon}
          />
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-800">
            ต้องการสั่งทำ{category.name.startsWith("งาน") ? category.name : `งาน${category.name}`}?
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            ติดต่อสอบถาม ประเมินราคาฟรี ไม่มีข้อผูกมัด คุยง่าย เป็นกันเอง พร้อมรับประกันความพอใจ
          </p>
          <div className="pt-2">
            <Link
              href="/contact"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3.5 rounded-full transition shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              ติดต่อสั่งงานผ่าน LINE OA
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
