import Link from "next/link";
import prisma from "@/lib/db";
import {
  BRAND,
  formatCategoryName,
  formatPortfolioTitle,
  formatReviewDisplay,
} from "@/lib/brand";
import {
  resolvePortfolioCoverUrl,
  resolvePortfolioImageUrl,
} from "@/lib/media";
import CustomerReviews from "@/components/CustomerReviews";
import PortfolioGallery, {
  type PortfolioGalleryItem,
} from "@/components/PortfolioGallery";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ArrowRightIcon,
  ClockIcon,
  LineIcon,
  ShieldCheckIcon,
  StarIcon,
} from "@/components/Icons";

export const revalidate = 3600;

const SERVICE_SUMMARIES: Record<string, string> = {
  "excel-models": "ผูกสูตรคำนวณอัตโนมัติ, ตารางรายรับ-รายจ่าย, จุดคุ้มทุน และกราฟสรุปข้อมูล",
  accounting: "สมุดรายวัน, งบการเงิน, วิเคราะห์อัตราส่วน และบัญชีต้นทุน",
  "business-plan": "แผนธุรกิจ, วิเคราะห์กลยุทธ์การตลาด และโครงสร้างรายได้",
  "spss-research": "วิเคราะห์ข้อมูลแบบสอบถาม, ไฟล์ .sav และแปลผลตารางสถิติเข้าใจง่าย",
  reports: "จัดทำเอกสารโครงสร้างมาตรฐาน, สารบัญอัตโนมัติ และจัดรูปเล่มมืออาชีพ",
  presentation: "ออกแบบสไลด์นำเสนอ PowerPoint, Canva และสไลด์เสนอโครงการ",
  engineering: "ตารางคำนวณเชิงวิศวกรรม, สรุปผลวิเคราะห์ข้อมูล และรายงานเทคนิค",
  law: "สรุปประเด็นกฎหมายธุรกิจ, ภาษีอากร และแผนผังความเข้าใจ",
  assignments: "วิเคราะห์โจทย์เฉพาะทาง และสรุปขั้นตอนคำนวณอย่างละเอียด",
};

const FALLBACK_SERVICES = [
  { name: "โมเดลคำนวณและตาราง Excel", slug: "excel-models" },
  { name: "การบัญชีและวิเคราะห์งบการเงิน", slug: "accounting" },
  { name: "แผนธุรกิจและการตลาด", slug: "business-plan" },
  { name: "วิเคราะห์สถิติและข้อมูล SPSS", slug: "spss-research" },
  { name: "จัดทำเอกสารและรูปเล่มมาตรฐาน", slug: "reports" },
  { name: "ออกแบบสไลด์ Canva & PowerPoint", slug: "presentation" },
  { name: "โมเดลคำนวณและวิศวกรรม", slug: "engineering" },
  { name: "สรุปกฎหมายธุรกิจและการบัญชี", slug: "law" },
  { name: "วิเคราะห์โจทย์และสรุปข้อมูลเฉพาะทาง", slug: "assignments" },
];

const WORKFLOW_STEPS = [
  {
    num: "1",
    title: "ทัก LINE ส่งรายละเอียด",
    desc: "แจ้งประเภทงาน ไฟล์แนบ และวันที่ต้องการใช้งาน",
  },
  {
    num: "2",
    title: "ประเมินราคาฟรี",
    desc: "แจ้งค่าบริการและกำหนดส่งชัดเจน ไม่มีค่าใช้จ่ายล่วงหน้า",
  },
  {
    num: "3",
    title: "เช็คสถานะออนไลน์",
    desc: "รับรหัส HW-XXXX ตรวจสอบความคืบหน้าได้ตลอด 24 ชม.",
  },
  {
    num: "4",
    title: "ตรวจรับและดาวน์โหลดไฟล์",
    desc: "ตรวจสอบความเรียบร้อยและรับลิงก์ไฟล์ฉบับสมบูรณ์",
  },
];

async function getHomeData() {
  try {
    const [categories, latestWorks, reviews] = await Promise.all([
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          _count: { select: { portfolios: { where: { published: true } } } },
        },
      }),
      prisma.portfolio.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 6,
        include: {
          category: { select: { name: true, slug: true } },
          images: {
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
      prisma.review.findMany({
        where: { visible: true },
        orderBy: { createdAt: "desc" },
        take: 12,
        select: {
          id: true,
          authorName: true,
          rating: true,
          comment: true,
          visible: true,
          createdAt: true,
        },
      }),
    ]);

    return { categories, latestWorks, reviews };
  } catch {
    return { categories: [], latestWorks: [], reviews: [] };
  }
}

export default async function HomePage() {
  const { categories, latestWorks, reviews } = await getHomeData();

  const initialReviews = reviews.map((r) => {
    const clean = formatReviewDisplay(r.authorName, r.comment);
    return {
      ...r,
      authorName: clean.authorName,
      comment: clean.comment,
      createdAt: r.createdAt.toISOString(),
    };
  });

  const avgRating =
    initialReviews.length > 0
      ? (
          initialReviews.reduce((acc, r) => acc + r.rating, 0) /
          initialReviews.length
        ).toFixed(1)
      : "5.0";

  const galleryWorks: PortfolioGalleryItem[] = latestWorks.map((p) => ({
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

  const displayServices = (
    categories.length > 0
      ? categories.map((c) => ({
          name: formatCategoryName(c.slug, c.name),
          slug: c.slug,
          count: c._count.portfolios,
        }))
      : FALLBACK_SERVICES.map((s) => ({ ...s, count: 0 }))
  ).map((s) => ({
    ...s,
    summary:
      SERVICE_SUMMARIES[s.slug] || "จัดทำและตรวจสอบความเรียบร้อยก่อนส่งมอบ",
  }));

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* 1. Calm, Focused Hero */}
      <section className="bg-[var(--sheet)] border-b border-[var(--rule)] py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[var(--ink)] leading-[1.22]">
            จัดทำเอกสารธุรกิจ โมเดล Excel การเงิน
            <br className="hidden sm:block" /> วิเคราะห์สถิติ SPSS และสไลด์นำเสนอ
          </h1>

          <p className="text-base sm:text-lg text-[var(--ink-muted)] max-w-2xl mx-auto leading-relaxed">
            ส่งรายละเอียดเข้ามาประเมินราคาฟรีก่อนตัดสินใจ ตรวจสูตรคำนวณและจัดรูปเล่มพร้อมใช้งานจริง พร้อมระบบเช็คสถานะงานออนไลน์ตลอด 24 ชม.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-7 py-3.5 rounded-lg text-sm sm:text-base transition shadow-xs"
            >
              <LineIcon className="w-5 h-5" />
              <span>ทัก LINE ประเมินราคาฟรี</span>
            </Link>
            <a
              href="#showcase"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] border border-[var(--rule-strong)] font-medium px-6 py-3.5 rounded-lg text-sm sm:text-base transition"
            >
              <span>ดูตัวอย่างผลงานจริง</span>
              <ArrowRightIcon className="w-4 h-4" />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs sm:text-sm text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <StarIcon className="w-4 h-4 text-amber-500" filled />
              <span>
                คะแนนรีวิว{" "}
                <strong className="font-ledger text-[var(--ink)]">
                  {avgRating}/5.0
                </strong>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="w-4 h-4 text-[var(--ink-muted)]" />
              <span>เก็บรักษาความลับข้อมูล 100%</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="w-4 h-4 text-[var(--ink-muted)]" />
              <span>{BRAND.hours}</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. Real Portfolio Showcase (Immediate 1-Click Lightbox) */}
      <section id="showcase" className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                ตัวอย่างผลงานจริง
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                คลิกที่ภาพเพื่อเปิดดูสไลด์ตัวอย่างทุกหน้าและซูมตรวจความละเอียดได้ทันที
              </p>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)] hover:text-[var(--ink-muted)] transition self-start sm:self-auto"
            >
              <span>ดูคลังผลงานทั้งหมด</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          <PortfolioGallery portfolios={galleryWorks} />
        </div>
      </section>

      {/* 3. Services Overview (No Empty Dead-End Links) */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[var(--sheet)] border-y border-[var(--rule)]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              ขอบเขตบริการที่รับจัดทำ
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              รองรับทั้งงานเอกสารธุรกิจ การวิเคราะห์ข้อมูล การเงิน และสไลด์นำเสนอ เลือกหมวดที่ต้องการสอบถามได้เลย
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayServices.map((service) => {
              const hasWork = service.count > 0;
              const href = hasWork
                ? `/portfolio/${service.slug}`
                : `/contact?category=${encodeURIComponent(service.name)}`;

              return (
                <Link
                  key={service.slug}
                  href={href}
                  className="group bg-[var(--paper)] hover:bg-[var(--sheet)] rounded-xl border border-[var(--rule)] hover:border-[var(--rule-strong)] p-5 transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-[var(--ink)] text-base leading-snug">
                      {service.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                      {service.summary}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] group-hover:translate-x-0.5 transition-transform">
                    <span>
                      {hasWork
                        ? `ดูตัวอย่างงาน (${service.count})`
                        : "สอบถาม / ประเมินราคา"}
                    </span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Simple 4-Step Process */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              ขั้นตอนการสั่งงานง่ายๆ
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              ชัดเจนทุกขั้นตอน ตรวจสอบความคืบหน้าได้จริงผ่านเว็บไซต์
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-[var(--sheet)] rounded-xl border border-[var(--rule)] p-5 space-y-2.5"
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--paper-subtle)] font-ledger text-xs font-bold text-[var(--ink)]">
                  {step.num}
                </span>
                <h3 className="font-semibold text-[var(--ink)] text-sm sm:text-base">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Real Customer Reviews */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[var(--sheet)] border-t border-[var(--rule)]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              เสียงตอบรับจากลูกค้าจริง
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              รีวิวจากผู้ที่ไว้วางใจให้ {BRAND.name} ช่วยดูแลงานเอกสารและชุดข้อมูล
            </p>
          </div>

          <CustomerReviews initialReviews={initialReviews} />
        </div>
      </section>

      {/* 6. Clean Closing CTA */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 bg-[var(--paper)] border-t border-[var(--rule)]">
        <div className="max-w-4xl mx-auto bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">
              พร้อมเริ่มงานหรืออยากสอบถามราคาก่อนไหม?
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              ทักแชท LINE ส่งรายละเอียดและกำหนดส่งมาให้ทีมงานประเมินราคาฟรีได้เลยครับ
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition shrink-0"
          >
            <LineIcon className="w-4 h-4" />
            <span>ส่งโจทย์ทาง LINE</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
