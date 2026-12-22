import Link from "next/link";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePortfolioCoverUrl, resolvePortfolioImageUrl } from "@/lib/media";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowUpRightIcon, LineIcon } from "@/components/Icons";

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

function getCategoryMeta(slug: string) {
  switch (slug) {
    case "excel-models":
      return { code: "XLSX", label: "Excel (.xlsx) ผูกสูตรคำนวณ" };
    case "accounting":
      return { code: "ACC", label: "งบการเงินและบัญชี" };
    case "business-plan":
      return { code: "BMC", label: "แผนธุรกิจ & BMC" };
    case "spss-research":
      return { code: "SPSS", label: "SPSS (.sav) และบทแปลผล" };
    case "reports":
      return { code: "DOCX", label: "Word (.docx) มาตรฐาน APA" };
    case "presentation":
      return { code: "DECK", label: "Canva & PowerPoint" };
    case "engineering":
      return { code: "ENG", label: "วิศวกรรมและแล็บคำนวณ" };
    case "law":
      return { code: "LAW", label: "กฎหมายธุรกิจและผังความคิด" };
    case "assignments":
      return { code: "TASK", label: "ใบงานและวิธีทำละเอียด" };
    default:
      return { code: "WORK", label: "ตัวอย่างผลงานจริง" };
  }
}

const quickPrograms = [
  { href: "/portfolio/excel-models", code: "XLSX", label: "Excel ผูกสูตร" },
  { href: "/portfolio/reports", code: "DOCX", label: "Word รายงาน" },
  { href: "/portfolio/presentation", code: "DECK", label: "Canva & PowerPoint" },
  { href: "/portfolio/spss-research", code: "SPSS", label: "SPSS สถิติ" },
  { href: "/portfolio/assignments", code: "TASK", label: "แบบฝึกหัด & ใบงาน" },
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
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Archive Catalogue Header (Left-Aligned) */}
      <section className="border-b border-[var(--rule-strong)] py-12 sm:py-16 px-6">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="font-ledger text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
              คลังผลงาน / ARCHIVE CATALOGUE
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[var(--ink)] tracking-tight leading-[1.2]">
              ตัวอย่างผลงานแยกตามสาขาวิชา
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-[1.8]">
              เลือกดูตัวอย่างงานตามหมวดวิชาและชนิดไฟล์ เพื่อตรวจสอบคุณภาพการจัดหน้า
              สูตรคำนวณ และความเรียบร้อยก่อนส่งโจทย์สั่งทำจริง
            </p>
          </div>

          <div className="flex items-center gap-6 border-t lg:border-t-0 lg:border-l border-[var(--rule)] pt-4 lg:pt-0 lg:pl-8 shrink-0">
            <div>
              <p className="font-ledger text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                {String(categories.length).padStart(2, "0")}
              </p>
              <p className="text-xs text-[var(--ink-faint)] mt-0.5">หมวดบริการ</p>
            </div>
            <div className="w-px h-10 bg-[var(--rule)]" aria-hidden="true" />
            <div>
              <p className="font-ledger text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                {String(totalPublished).padStart(2, "0")}
              </p>
              <p className="text-xs text-[var(--ink-faint)] mt-0.5">ตัวอย่างงานจริง</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Software Navigation */}
      <section className="bg-[var(--sheet)] border-b border-[var(--rule)] py-3.5 px-4 sm:px-6 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="font-ledger text-[11px] text-[var(--ink-faint)] whitespace-nowrap pr-2">
            โปรแกรมหลัก:
          </span>
          {quickPrograms.map((prog) => (
            <Link
              key={prog.href}
              href={prog.href}
              className="px-3 py-1.5 rounded-[3px] border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--sheet)] text-[var(--ink)] whitespace-nowrap transition inline-flex items-center gap-2"
            >
              <span className="font-ledger text-[10px] text-[var(--accent)] font-semibold">
                {prog.code}
              </span>
              <span>{prog.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Category Exhibition Grid */}
      <section className="py-12 sm:py-16 px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          {categories.length === 0 ? (
            <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] max-w-lg mx-auto p-8 sm:p-10 space-y-4">
              <p className="font-ledger text-xs text-[var(--ink-faint)]">
                ARCHIVE / EMPTY
              </p>
              <p className="font-editorial text-xl font-bold text-[var(--ink)]">
                ยังไม่มีหมวดหมู่ผลงานในขณะนี้
              </p>
              <p className="text-[var(--ink-muted)] text-sm leading-relaxed">
                สามารถติดต่อสอบถามหรือส่งโจทย์งานได้โดยตรงทาง LINE
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-5 py-2.5 rounded-[3px] text-sm transition"
              >
                <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
                <span>ติดต่อสอบถามงาน</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat, idx) => {
                const meta = getCategoryMeta(cat.slug);
                const indexNum = String(idx + 1).padStart(2, "0");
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
                    className="group bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] hover:border-[var(--ink)] transition overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--paper-subtle)]">
                      {coverImg ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={coverImg}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                          loading="lazy"
                        />
                      ) : (
                        /* Typographic Specimen Cover */
                        <div
                          className="w-full h-full flex flex-col justify-between p-5"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(to bottom, transparent, transparent 23px, rgba(22, 22, 21, 0.06) 24px)",
                          }}
                        >
                          <div className="font-ledger text-[10px] tracking-[0.14em] text-[var(--ink-faint)]">
                            <span>SPECIMEN</span>
                          </div>
                          <div className="space-y-1">
                            <p className="font-ledger text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)] group-hover:text-[var(--accent)] transition">
                              {indexNum} / {meta.code}
                            </p>
                            <p className="text-xs text-[var(--ink-muted)]">
                              {meta.label}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-[var(--rule)] flex items-center justify-between font-ledger text-[10px] tracking-[0.12em] text-[var(--ink-faint)]">
                            <span>{cat.slug.toUpperCase()}</span>
                            <span>{meta.code}</span>
                          </div>
                        </div>
                      )}

                      <span className="absolute top-3 right-3 bg-[var(--ink)]/90 text-[var(--paper)] font-ledger text-[11px] px-2.5 py-0.5 rounded-[2px]">
                        {cat._count.portfolios} ตัวอย่าง
                      </span>
                    </div>

                    <div className="p-5 border-t border-[var(--rule)] flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 font-ledger text-[11px] text-[var(--ink-faint)]">
                          <span>
                            {indexNum} · {meta.code}
                          </span>
                          <span className="truncate">{meta.label}</span>
                        </div>
                        <h2 className="text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition leading-snug">
                          {cat.name}
                        </h2>
                      </div>

                      <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs">
                        <span className="text-[var(--ink-faint)]">
                          เปิดดูรายละเอียดในหมวด
                        </span>
                        <span className="inline-flex items-center gap-1 text-[var(--ink)] font-medium group-hover:text-[var(--accent)] transition">
                          <span>เข้าชม</span>
                          <ArrowUpRightIcon className="w-3.5 h-3.5" />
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

      {/* Bottom Editorial Inquiry Strip */}
      <section className="py-12 px-6 bg-[var(--paper-subtle)] border-t border-[var(--rule-strong)]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--ink)]">
              ไม่เจอหมวดวิชาที่ต้องการ หรือมีโจทย์เฉพาะทาง?
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              ส่งไฟล์โจทย์หรือแนวทางงานเข้ามาให้ทีมงานช่วยประเมินราคาฟรีได้เลยครับ
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2.5 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-6 py-3 rounded-[3px] text-sm transition shrink-0 self-start md:self-auto"
          >
            <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
            <span>ส่งโจทย์สอบถามทาง LINE</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
