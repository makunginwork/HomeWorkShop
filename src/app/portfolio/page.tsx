import Link from "next/link";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePortfolioCoverUrl, resolvePortfolioImageUrl } from "@/lib/media";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRightIcon, LineIcon } from "@/components/Icons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "ตัวอย่างผลงานทั้งหมด",
  description:
    "รวมตัวอย่างผลงานทุกประเภท — Excel ผูกสูตร, บัญชีการเงิน, แผนธุรกิจ, สถิติ SPSS, รายงาน Word, สไลด์ Canva และใบงาน",
};

async function getCategoriesWithPortfolios() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { portfolios: { where: { published: true } } } },
      portfolios: {
        where: { published: true },
        take: 1,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          imageUrl: true,
          updatedAt: true,
          images: {
            take: 1,
            orderBy: { sortOrder: "asc" },
            select: { id: true, imageUrl: true },
          },
        },
      },
    },
  });
}

function getCategoryFormatBadge(slug: string) {
  switch (slug) {
    case "excel-models":
      return { label: "Excel (.xlsx) ผูกสูตร", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "accounting":
      return { label: "งบการเงิน & บัญชี", color: "bg-teal-50 text-teal-700 border-teal-200" };
    case "business-plan":
      return { label: "แผนธุรกิจ & BMC", color: "bg-indigo-50 text-indigo-700 border-indigo-200" };
    case "spss-research":
      return { label: "SPSS (.sav) & แปลผล", color: "bg-amber-50 text-amber-700 border-amber-200" };
    case "reports":
      return { label: "Word (.docx) APA", color: "bg-blue-50 text-blue-700 border-blue-200" };
    case "presentation":
      return { label: "Canva & PowerPoint", color: "bg-violet-50 text-violet-700 border-violet-200" };
    case "engineering":
      return { label: "วิศวกรรม & แล็บคำนวณ", color: "bg-cyan-50 text-cyan-700 border-cyan-200" };
    case "law":
      return { label: "Mind Map & กฎหมาย", color: "bg-purple-50 text-purple-700 border-purple-200" };
    case "assignments":
      return { label: "ใบงาน & วิธีทำละเอียด", color: "bg-rose-50 text-rose-700 border-rose-200" };
    default:
      return { label: "ตัวอย่างผลงานจริง", color: "bg-slate-50 text-slate-700 border-slate-200" };
  }
}

const quickPrograms = [
  { href: "/portfolio/excel-models", icon: "📗", label: "Excel (.xlsx) ผูกสูตร", style: "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200" },
  { href: "/portfolio/reports", icon: "📘", label: "Word (.docx) รายงาน", style: "bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200" },
  { href: "/portfolio/presentation", icon: "🎨", label: "Canva & PowerPoint", style: "bg-violet-50 hover:bg-violet-100 text-violet-800 border-violet-200" },
  { href: "/portfolio/spss-research", icon: "📈", label: "SPSS (.sav) สถิติ", style: "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200" },
  { href: "/portfolio/assignments", icon: "✏️", label: "แบบฝึกหัด & ใบงาน", style: "bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200" },
];

export default async function PortfolioPage() {
  let categories: Awaited<ReturnType<typeof getCategoriesWithPortfolios>> = [];
  try {
    categories = await getCategoriesWithPortfolios();
  } catch {
    // DB ไม่พร้อม
  }

  const totalPublished = categories.reduce((sum, c) => sum + c._count.portfolios, 0);

  return (
    <div className="min-h-screen bg-slate-50/40 flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white border-b border-slate-200/70 py-14 sm:py-16 px-6">
        <div className="absolute inset-0 bg-grid-slate pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-white border border-blue-200/80 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full shadow-xs">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>
              {categories.length} หมวดบริการ
              {totalPublished > 0 ? ` · ${totalPublished} ตัวอย่างงานจริง` : " · พร้อมรับงานทุกสาขา"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            ตัวอย่าง<span className="text-blue-600">ผลงานของเรา</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            เลือกดูตัวอย่างงานแยกตามสาขาวิชาและโปรแกรมที่ต้องการ — ตรวจสอบคุณภาพการจัดหน้า สูตรคำนวณ และความเรียบร้อยก่อนสั่งทำจริง
          </p>
        </div>
      </section>

      {/* Quick Software Navigation */}
      <section className="bg-white border-b border-slate-200/70 py-3.5 px-4 sm:px-6 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="text-slate-400 font-semibold whitespace-nowrap pr-1">
            โปรแกรมหลัก:
          </span>
          {quickPrograms.map((prog) => (
            <Link
              key={prog.href}
              href={prog.href}
              className={`px-3.5 py-1.5 rounded-full font-medium border whitespace-nowrap transition flex items-center gap-1.5 ${prog.style}`}
            >
              <span>{prog.icon}</span>
              <span>{prog.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Category Grid */}
      <section className="py-12 sm:py-16 px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          {categories.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 max-w-lg mx-auto p-8 shadow-xs">
              <p className="text-4xl mb-4">📂</p>
              <p className="text-slate-800 font-bold text-lg">ยังไม่มีหมวดหมู่ผลงานในขณะนี้</p>
              <p className="text-slate-500 text-sm mt-2">
                สามารถติดต่อสอบถามหรือส่งโจทย์งานได้โดยตรงทาง LINE
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition"
              >
                <LineIcon className="w-4 h-4" />
                <span>ติดต่อสอบถามงาน</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => {
                const badge = getCategoryFormatBadge(cat.slug);
                const firstWork = cat.portfolios[0];
                const coverImg = firstWork
                  ? resolvePortfolioCoverUrl(
                      firstWork.id,
                      firstWork.imageUrl,
                      firstWork.updatedAt
                    ) ||
                    (firstWork.images[0]
                      ? resolvePortfolioImageUrl(
                          firstWork.images[0].id,
                          firstWork.images[0].imageUrl
                        )
                      : null)
                  : null;

                return (
                  <Link
                    key={cat.id}
                    href={`/portfolio/${cat.slug}`}
                    className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition duration-300 overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                      {coverImg ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverImg}
                            alt={cat.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />
                        </>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-100 via-blue-50/70 to-indigo-100/80 flex items-center justify-center">
                          <span className="text-5xl group-hover:scale-110 transition duration-300">
                            {cat.icon || "📁"}
                          </span>
                        </div>
                      )}

                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur shadow-sm flex items-center justify-center text-lg">
                          {cat.icon || "📁"}
                        </span>
                      </div>

                      <span className="absolute top-3 right-3 bg-slate-950/75 backdrop-blur text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/15">
                        {cat._count.portfolios} ตัวอย่าง
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                        <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition leading-snug">
                          {cat.name}
                        </h2>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-400">เปิดดูรายละเอียดผลงาน</span>
                        <span className="inline-flex items-center gap-1 text-blue-600 font-semibold group-hover:gap-1.5 transition-all">
                          <span>เข้าชมหมวดนี้</span>
                          <ArrowRightIcon className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 px-6 bg-white border-t border-slate-200/70">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            ไม่เจอหมวดวิชาที่ต้องการ หรือมีโจทย์เฉพาะทาง?
          </h2>
          <p className="text-sm text-slate-500">
            ส่งไฟล์โจทย์หรือแนวทางงานเข้ามาให้ทีมงานช่วยประเมินราคาฟรีได้เลยครับ
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold px-7 py-3 rounded-xl text-sm transition shadow-sm"
          >
            <LineIcon className="w-4 h-4" />
            <span>ส่งโจทย์สอบถามทาง LINE</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
