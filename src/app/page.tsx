import Link from "next/link";
import prisma from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { resolvePortfolioCoverUrl, resolvePortfolioImageUrl } from "@/lib/media";
import CustomerReviews from "@/components/CustomerReviews";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  LineIcon,
  SearchIcon,
} from "@/components/Icons";

// ISR: แคชหน้าเว็บล่วงหน้าบน Edge CDN 1 ชม. (และอัปเดตทันทีผ่าน On-Demand Revalidation)
export const revalidate = 3600;

type ServiceMeta = {
  code: string;
  format: string;
};

const SERVICE_META: Record<string, ServiceMeta> = {
  "excel-models": { code: "XLSX", format: "ผูกสูตรอัตโนมัติ · CVP · จุดคุ้มทุน · กราฟวิเคราะห์" },
  accounting: { code: "ACC", format: "สมุดรายวัน · งบการเงิน · บัญชีต้นทุน · ปิดบัญชี" },
  "business-plan": { code: "BMC", format: "แผนธุรกิจ · Business Model Canvas · การตลาด 7Ps" },
  "spss-research": { code: "SPSS", format: "ไฟล์ .sav · Cronbach · t-test · ANOVA · บทแปลผล" },
  reports: { code: "DOCX", format: "รายงานวิชาการ · สารบัญอัตโนมัติ · อ้างอิง APA 7th" },
  presentation: { code: "DECK", format: "สไลด์นำเสนอ PowerPoint · Canva · Pitch Deck" },
  engineering: { code: "ENG", format: "โมเดลคำนวณ · วิเคราะห์แล็บ · วิศวกรรมและดิจิทัล" },
  law: { code: "LAW", format: "สรุปกฎหมายธุรกิจและการบัญชี · ผังความคิด" },
  assignments: { code: "TASK", format: "ใบงาน · แบบฝึกหัดแสดงวิธีทำละเอียดทุกขั้นตอน" },
};

const defaultServices = [
  { name: "งานคำนวณและแบบจำลอง Excel", slug: "excel-models" },
  { name: "การบัญชีและการเงิน", slug: "accounting" },
  { name: "แผนธุรกิจและการตลาด", slug: "business-plan" },
  { name: "สถิติและการวิจัย SPSS", slug: "spss-research" },
  { name: "รายงานและสารสนเทศ", slug: "reports" },
  { name: "งานนำเสนอ & Canva", slug: "presentation" },
  { name: "วิศวกรรมและวิชาคำนวณ", slug: "engineering" },
  { name: "กฎหมายธุรกิจและการบัญชี", slug: "law" },
  { name: "แบบฝึกหัดและใบงาน", slug: "assignments" },
];

const quickFormats = [
  { href: "/portfolio/excel-models", code: "XLSX", label: "Excel ผูกสูตร" },
  { href: "/portfolio/reports", code: "DOCX", label: "Word รายงาน APA" },
  { href: "/portfolio/spss-research", code: "SPSS", label: "สถิติวิจัย .sav" },
  { href: "/portfolio/presentation", code: "DECK", label: "Canva & สไลด์" },
  { href: "/portfolio/assignments", code: "TASK", label: "ใบงานคำนวณ" },
];

const workflowSteps = [
  {
    num: "01",
    title: "ส่งโจทย์และกำหนดส่งทาง LINE",
    desc: "แนบรายละเอียดโจทย์ ไฟล์อ้างอิง หรือเกณฑ์ให้คะแนน ทีมงานประเมินขอบเขตและแจ้งราคาชัดเจนก่อนเริ่มงาน ไม่มีค่าใช้จ่ายล่วงหน้า",
  },
  {
    num: "02",
    title: "ยืนยันคิวและออกรหัสติดตามงาน",
    desc: "เมื่อตกลงขอบเขตเรียบร้อย ระบบจะออกรหัสคิวงานเฉพาะ (HW-XXXX) เพื่อให้คุณตรวจสอบสถานะและวันส่งมอบได้ทันที",
  },
  {
    num: "03",
    title: "จัดทำและตรวจทานตามมาตรฐาน",
    desc: "ผูกสูตรคำนวณ จัดหน้าเอกสารตามรูปแบบวิชาการ และตรวจสอบความถูกต้องครบถ้วนก่อนส่งมอบทุกไฟล์",
  },
  {
    num: "04",
    title: "ตรวจรับไฟล์ฉบับสมบูรณ์และปรับแก้ตามบรีฟ",
    desc: "ส่งมอบไฟล์ต้นฉบับที่แก้ไขต่อได้ครบชุด พร้อมดูแลปรับแก้ไขเพิ่มเติมตามขอบเขตที่ตกลงไว้จนเรียบร้อย",
  },
];

const studioStandards = [
  {
    label: "ตรงเวลาตามคิว",
    detail: "วางแผนส่งมอบชัดเจน รองรับงานด่วนตามตารางคิวจริง พร้อมหน้าเช็คสถานะ 24 ชม.",
  },
  {
    label: "ตรวจสอบก่อนส่ง",
    detail: "เช็คสูตรคำนวณ หน่วยบัญชี รูปแบบอ้างอิง APA 7th และการจัดหน้าทุกครั้งก่อนส่งไฟล์",
  },
  {
    label: "ความลับลูกค้า 100%",
    detail: "ไม่เผยแพร่ชื่อ-นามสกุล สถาบัน หรือไฟล์ข้อมูลส่วนตัวของลูกค้าในหน้าเว็บหรือภายนอก",
  },
];

async function getHomeData() {
  const [categories, latestWorks, reviews] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { portfolios: { where: { published: true } } } },
      },
    }),
    prisma.portfolio.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 6,
      include: {
        category: { select: { name: true, icon: true, slug: true } },
        images: { take: 1, orderBy: { sortOrder: "asc" }, select: { id: true, imageUrl: true } },
        _count: { select: { images: true } },
      },
    }),
    prisma.review.findMany({
      where: { visible: true },
      orderBy: { createdAt: "desc" },
      take: 30,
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
}

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof getHomeData>>["categories"] = [];
  let latestWorks: Awaited<ReturnType<typeof getHomeData>>["latestWorks"] = [];
  let rawReviews: Awaited<ReturnType<typeof getHomeData>>["reviews"] = [];

  try {
    const data = await getHomeData();
    categories = data.categories;
    latestWorks = data.latestWorks;
    rawReviews = data.reviews;
  } catch {
    // Fallback หาก DB ไม่พร้อมตอน build
  }

  const displayServices =
    categories.length > 0
      ? categories.map((c, idx) => {
          const meta = SERVICE_META[c.slug];
          return {
            index: String(idx + 1).padStart(2, "0"),
            code: meta?.code || "WORK",
            name: c.name,
            slug: c.slug,
            format: meta?.format || "ตัวอย่างผลงานจริงแยกตามหมวดหมู่",
            count: c._count.portfolios,
          };
        })
      : defaultServices.map((s, idx) => {
          const meta = SERVICE_META[s.slug];
          return {
            index: String(idx + 1).padStart(2, "0"),
            code: meta?.code || "WORK",
            name: s.name,
            slug: s.slug,
            format: meta?.format || "ตัวอย่างผลงานจริง",
            count: 0,
          };
        });

  const initialReviews = rawReviews.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  const avgRating =
    initialReviews.length > 0
      ? (
          initialReviews.reduce((acc, r) => acc + r.rating, 0) /
          initialReviews.length
        ).toFixed(1)
      : "5.0";

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* ===== 1. Asymmetric 12-Col Split Hero ===== */}
      <section className="border-b border-[var(--rule-strong)]">
        <div className="max-w-6xl mx-auto px-6 py-12 sm:py-18 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
            {/* Left 7 Cols: Editorial Statement */}
            <div className="lg:col-span-7 lg:pr-12 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 bg-[var(--accent)] shrink-0" aria-hidden="true" />
                <p className="font-ledger text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  {BRAND.tagline}
                </p>
              </div>

              <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[50px] font-bold text-[var(--ink)] leading-[1.24] tracking-tight">
                งานเอกสารวิชาการและชุดข้อมูลธุรกิจ ที่ทำด้วยความละเอียดของคนทำงานจริง
              </h1>

              <p className="text-base text-[var(--ink-muted)] max-w-xl leading-[1.85]">
                รับทำรายงานวิชาการตามมาตรฐาน APA โมเดล Excel ผูกสูตรคำนวณ งบการเงินบัญชี
                วิเคราะห์สถิติวิจัย SPSS และสไลด์นำเสนอ ตรวจทานก่อนส่งมอบทุกไฟล์
                พร้อมรหัสติดตามสถานะงานออนไลน์ตลอด 24 ชม.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2.5 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] px-6 py-3.5 rounded-[3px] text-sm font-medium transition"
                >
                  <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
                  <span>ส่งโจทย์ประเมินราคาทาง LINE</span>
                </Link>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center justify-center gap-2 bg-transparent hover:bg-[var(--paper-subtle)] text-[var(--ink)] border border-[var(--rule-strong)] px-6 py-3.5 rounded-[3px] text-sm font-medium transition"
                >
                  <span>ดูแฟ้มตัวอย่างงาน</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right 5 Cols: Studio Specification Sheet */}
            <div className="lg:col-span-5 lg:border-l lg:border-[var(--rule)] lg:pl-10">
              <div className="bg-[var(--sheet)] border border-[var(--rule-strong)] rounded-[3px]">
                <div className="px-5 py-3 border-b border-[var(--rule-strong)] flex items-center justify-between gap-2 bg-[var(--paper-subtle)]/50">
                  <span className="font-ledger text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    ข้อมูลสตูดิโอ / SPEC SHEET
                  </span>
                  <span className="font-ledger text-[11px] text-[var(--ink)] font-medium">
                    {BRAND.name}
                  </span>
                </div>

                <dl className="divide-y divide-[var(--rule)] text-xs sm:text-[13px]">
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-2 items-baseline">
                    <dt className="col-span-5 text-[var(--ink-faint)]">ไฟล์ส่งมอบหลัก</dt>
                    <dd className="col-span-7 font-ledger text-[var(--ink)] text-right">
                      .XLSX · .SAV · .DOCX · .PPTX
                    </dd>
                  </div>
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-2 items-baseline">
                    <dt className="col-span-5 text-[var(--ink-faint)]">คะแนนรีวิวจริง</dt>
                    <dd className="col-span-7 text-right">
                      <span className="font-ledger font-semibold text-[var(--ink)]">
                        {avgRating} / 5.0
                      </span>
                      <span className="text-[var(--ink-faint)] ml-1.5 font-ledger">
                        ({initialReviews.length} รีวิว)
                      </span>
                    </dd>
                  </div>
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-2 items-baseline">
                    <dt className="col-span-5 text-[var(--ink-faint)]">ขอบเขตบริการ</dt>
                    <dd className="col-span-7 text-right text-[var(--ink)]">
                      <span className="font-ledger font-semibold">
                        {String(displayServices.length).padStart(2, "0")}
                      </span>{" "}
                      หมวดวิชา · ประเมินราคาฟรี
                    </dd>
                  </div>
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-2 items-baseline">
                    <dt className="col-span-5 text-[var(--ink-faint)]">การเก็บความลับ</dt>
                    <dd className="col-span-7 text-right text-[var(--ink)]">
                      100% ไม่เผยแพร่ชื่อลูกค้า
                    </dd>
                  </div>
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-2 items-baseline">
                    <dt className="col-span-5 text-[var(--ink-faint)]">เวลาทำการ</dt>
                    <dd className="col-span-7 text-right font-ledger text-[var(--ink)]">
                      {BRAND.hours}
                    </dd>
                  </div>
                </dl>

                {/* Quick HW-XXXX Tracking Form */}
                <form
                  action="/client"
                  method="GET"
                  className="p-5 bg-[var(--paper-subtle)]/60 border-t border-[var(--rule)] space-y-2.5"
                >
                  <label
                    htmlFor="hero-track-code"
                    className="flex items-center justify-between text-xs font-medium text-[var(--ink)]"
                  >
                    <span>เช็คสถานะงานด้วยรหัสคิว</span>
                    <span className="font-ledger text-[10px] text-[var(--ink-faint)]">
                      HW-XXXX
                    </span>
                  </label>
                  <div className="flex items-stretch gap-2">
                    <div className="relative flex-1">
                      <SearchIcon className="w-3.5 h-3.5 text-[var(--ink-faint)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-track-code"
                        name="code"
                        type="text"
                        placeholder="กรอกรหัส เช่น HW-1042"
                        className="w-full bg-[var(--sheet)] border border-[var(--rule-strong)] rounded-[3px] pl-9 pr-3 py-2 font-ledger text-xs text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--ink)]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] px-4 py-2 rounded-[3px] text-xs font-medium transition shrink-0 cursor-pointer"
                    >
                      เช็คงาน
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2. Numbered Service Ledger Table (01..09) ===== */}
      <section className="py-16 sm:py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[var(--rule-strong)]">
            <div className="space-y-2">
              <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
                01 — สารบัญบริการ
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
                ขอบเขตงานที่รับจัดทำทั้งหมด
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed">
              รองรับทั้งระดับมัธยม มหาวิทยาลัย ฝึกงาน และเอกสารธุรกิจ คลิกเลือกหมวดเพื่อดูตัวอย่างไฟล์และโครงสร้างงานจริง
            </p>
          </div>

          {/* Quick Format Index Strip */}
          <div className="py-4 border-b border-[var(--rule)] flex items-center gap-x-5 gap-y-2 flex-wrap text-xs">
            <span className="font-ledger text-[11px] text-[var(--ink-faint)] uppercase tracking-wider">
              เลือกตามชนิดไฟล์:
            </span>
            {quickFormats.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] transition group"
              >
                <span className="font-ledger text-[10px] px-1.5 py-0.5 bg-[var(--sheet)] border border-[var(--rule)] rounded-[2px] text-[var(--ink)] group-hover:border-[var(--ink)] transition">
                  {item.code}
                </span>
                <span className="underline-offset-4 group-hover:underline">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Ledger Column Headers (Desktop) */}
          <div className="hidden md:grid grid-cols-12 py-3 border-b border-[var(--rule-strong)] font-ledger text-[11px] tracking-[0.08em] text-[var(--ink-faint)]">
            <span className="col-span-2">ลำดับ / รหัสไฟล์</span>
            <span className="col-span-4">หมวดบริการ</span>
            <span className="col-span-4">รายละเอียดและรูปแบบส่งมอบ</span>
            <span className="col-span-2 text-right">แฟ้มตัวอย่าง</span>
          </div>

          {/* 01..09 Horizontal Hairline Rows */}
          <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule-strong)]">
            {displayServices.map((s) => (
              <Link
                key={s.slug}
                href={`/portfolio/${s.slug}`}
                className="group grid grid-cols-12 items-baseline gap-y-1.5 gap-x-4 py-5 px-2 -mx-2 hover:bg-[var(--sheet)] transition"
              >
                <div className="col-span-4 md:col-span-2 flex items-center gap-2 font-ledger text-xs">
                  <span className="text-[var(--ink-faint)]">{s.index}</span>
                  <span className="px-1.5 py-0.5 border border-[var(--rule)] bg-[var(--sheet)] text-[10px] text-[var(--ink)] rounded-[2px] group-hover:border-[var(--ink)] transition">
                    {s.code}
                  </span>
                </div>

                <div className="col-span-8 md:col-span-4">
                  <h3 className="text-sm sm:text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition leading-snug">
                    {s.name}
                  </h3>
                </div>

                <div className="col-span-8 md:col-span-4 text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                  {s.format}
                </div>

                <div className="col-span-4 md:col-span-2 flex items-center justify-end gap-1.5 font-ledger text-xs text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition">
                  <span>{s.count > 0 ? `${s.count} ผลงาน` : "ดูหมวดนี้"}</span>
                  <ArrowUpRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 3. Exhibition Plate Portfolio Showcase ===== */}
      <section className="py-16 sm:py-24 px-6 bg-[var(--paper-subtle)] border-y border-[var(--rule)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[var(--rule-strong)]">
            <div className="space-y-2">
              <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
                02 — แฟ้มผลงานคัดสรร
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
                ตัวอย่างผลงานที่จัดทำและส่งมอบจริง
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 bg-[var(--sheet)] hover:bg-[var(--ink)] hover:text-[var(--paper)] text-[var(--ink)] border border-[var(--rule-strong)] px-4 py-2.5 rounded-[3px] text-xs font-medium transition self-start sm:self-auto"
            >
              <span>เปิดดูคลังผลงานทั้งหมด</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {latestWorks.length === 0 ? (
            <div className="bg-[var(--sheet)] border border-[var(--rule-strong)] rounded-[3px] p-8 sm:p-12 max-w-2xl space-y-4">
              <p className="font-ledger text-xs text-[var(--ink-faint)]">
                ARCHIVE / READY FOR COMMISSION
              </p>
              <p className="font-editorial text-xl font-bold text-[var(--ink)]">
                พร้อมรับจัดทำงานทุกสาขาวิชาและเอกสารธุรกิจ
              </p>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                เลือกดูรายละเอียดแต่ละหมวดในสารบัญด้านบน หรือส่งไฟล์โจทย์เข้ามาปรึกษาและประเมินราคาฟรีทาง LINE ได้ทันที
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-5 py-2.5 rounded-[3px] text-xs transition"
                >
                  <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
                  <span>สอบถามหรือสั่งงานทาง LINE</span>
                </Link>
              </div>
            </div>
          ) : latestWorks.length === 1 ? (
            /* Single Featured Exhibition Plate (12-col Asymmetric Frame) */
            (() => {
              const item = latestWorks[0];
              const thumbUrl =
                resolvePortfolioCoverUrl(item.id, item.imageUrl, item.updatedAt) ||
                (item.images[0]
                  ? resolvePortfolioImageUrl(item.images[0].id, item.images[0].imageUrl)
                  : null);
              const slideCount = item._count.images;
              const code = SERVICE_META[item.category.slug]?.code || "WORK";

              return (
                <Link
                  href={`/portfolio/${item.category.slug}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 bg-[var(--sheet)] border border-[var(--rule-strong)] rounded-[3px] overflow-hidden hover:border-[var(--ink)] transition"
                >
                  <div className="lg:col-span-7 aspect-[16/10] bg-[#161615] overflow-hidden relative">
                    {thumbUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={thumbUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-[var(--paper)] flex flex-col items-center justify-center gap-1">
                        <span className="font-ledger text-2xl font-semibold text-[var(--ink)]">
                          01 / {code}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {item.category.name}
                        </span>
                      </div>
                    )}
                    {slideCount > 1 && (
                      <span className="absolute top-3 right-3 bg-[var(--ink)]/90 text-[var(--paper)] font-ledger text-[11px] px-2.5 py-1 rounded-[2px]">
                        {slideCount} แผ่นงาน
                      </span>
                    )}
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-[var(--rule)]">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 font-ledger text-[11px] text-[var(--ink-faint)]">
                        <span className="text-[var(--accent)] font-medium">
                          PLATE 01 · {code}
                        </span>
                        <span>{item.category.name}</span>
                      </div>
                      <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition leading-snug">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-[var(--ink-muted)] leading-[1.8] line-clamp-4">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[var(--rule)] flex items-center justify-between text-xs">
                      <span className="font-ledger text-[var(--ink-faint)]">
                        {slideCount > 0 ? `${slideCount} ภาพตัวอย่างในแฟ้ม` : "เปิดดูรายละเอียด"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition">
                        <span>เปิดตรวจแผ่นงาน</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })()
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestWorks.map((item, idx) => {
                const thumbUrl =
                  resolvePortfolioCoverUrl(item.id, item.imageUrl, item.updatedAt) ||
                  (item.images[0]
                    ? resolvePortfolioImageUrl(item.images[0].id, item.images[0].imageUrl)
                    : null);
                const slideCount = item._count.images;
                const code = SERVICE_META[item.category.slug]?.code || "WORK";
                const plateNum = String(idx + 1).padStart(2, "0");

                return (
                  <Link
                    key={item.id}
                    href={`/portfolio/${item.category.slug}`}
                    className="group bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] hover:border-[var(--ink)] transition overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#161615] relative">
                      {thumbUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={thumbUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full bg-[var(--paper)] flex flex-col items-center justify-center gap-1">
                          <span className="font-ledger text-xl font-semibold text-[var(--ink)]">
                            {plateNum} / {code}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">
                            {item.category.name}
                          </span>
                        </div>
                      )}

                      {slideCount > 1 && (
                        <span className="absolute top-3 right-3 bg-[var(--ink)]/90 text-[var(--paper)] font-ledger text-[11px] px-2.5 py-0.5 rounded-[2px]">
                          {slideCount} รูป
                        </span>
                      )}
                    </div>

                    <div className="p-5 border-t border-[var(--rule)] flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 font-ledger text-[11px] text-[var(--ink-faint)]">
                          <span>
                            {plateNum} / {code}
                          </span>
                          <span className="truncate">{item.category.name}</span>
                        </div>
                        <h3 className="font-semibold text-[var(--ink)] text-sm sm:text-base group-hover:text-[var(--accent)] transition line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-xs text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs">
                        <span className="text-[var(--ink-faint)]">เปิดดูในแกลเลอรี</span>
                        <span className="inline-flex items-center gap-1 text-[var(--ink)] font-medium group-hover:text-[var(--accent)] transition">
                          <span>ดูรายละเอียด</span>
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

      {/* ===== 4. Sticky Split Workflow & Standards ===== */}
      <section className="py-16 sm:py-24 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left 4 Cols Sticky */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-6">
            <div className="space-y-2.5">
              <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
                03 — มาตรฐานและขั้นตอน
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-[1.28]">
                วิธีทำงานที่ชัดเจน ตั้งแต่รับโจทย์จนส่งไฟล์
              </h2>
            </div>

            <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule-strong)] pt-1">
              {studioStandards.map((item) => (
                <div key={item.label} className="py-3.5 space-y-1">
                  <p className="text-xs font-semibold text-[var(--ink)]">
                    {item.label}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 8 Cols Numbered Editorial List (01-04) */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule-strong)]">
              {workflowSteps.map((step) => (
                <div
                  key={step.num}
                  className="py-7 sm:py-8 grid grid-cols-12 gap-4 items-baseline"
                >
                  <div className="col-span-2 sm:col-span-2">
                    <span className="font-ledger text-xl sm:text-2xl font-semibold text-[var(--accent)]">
                      {step.num}
                    </span>
                  </div>
                  <div className="col-span-10 sm:col-span-10 space-y-2">
                    <h3 className="text-base sm:text-lg font-semibold text-[var(--ink)]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[var(--ink-muted)] leading-[1.85]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== 5. Customer Reviews (SSR Hydrated) ===== */}
      <section className="py-16 sm:py-24 px-6 bg-[var(--paper-subtle)]/70 border-t border-[var(--rule)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-10 border-b border-[var(--rule-strong)]">
            <div className="space-y-2">
              <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
                04 — บันทึกเสียงตอบรับ
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
                ความคิดเห็นจากลูกค้าที่ใช้บริการจริง
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-md">
              เสียงตอบรับตรงไปตรงมาจากผู้ที่ไว้วางใจให้ {BRAND.name} ดูแลงานเอกสารและชุดข้อมูล
            </p>
          </div>

          <CustomerReviews initialReviews={initialReviews} />
        </div>
      </section>

      {/* ===== 6. Double-Ruled Direct Inquiry Strip ===== */}
      <section className="py-16 sm:py-20 px-6 bg-[var(--paper)]">
        <div className="max-w-6xl mx-auto border-y-2 border-[var(--ink)] py-2">
          <div className="border-y border-[var(--rule)] py-10 sm:py-12 px-2 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="font-ledger text-[11px] tracking-[0.14em] text-[var(--accent)]">
                05 — เริ่มต้นส่งโจทย์
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-snug">
                มีโจทย์งานหรือกำหนดส่งที่ต้องการให้ช่วยดูแลใช่ไหม?
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                ส่งรายละเอียดและไฟล์แนบมาประเมินราคาฟรีก่อนได้เลย ไม่มีค่าใช้จ่ายล่วงหน้า
                พร้อมแบบฟอร์มสรุปโจทย์หน้าติดต่อที่ช่วยให้คุยจบไว
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2.5 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-6 py-3.5 rounded-[3px] text-sm transition"
              >
                <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
                <span>ส่งโจทย์ทาง LINE</span>
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center gap-2 bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] border border-[var(--rule-strong)] text-[var(--ink)] font-medium px-6 py-3.5 rounded-[3px] text-sm transition"
              >
                <span>ดูตัวอย่างงาน</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
