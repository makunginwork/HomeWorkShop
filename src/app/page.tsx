import Link from "next/link";
import prisma from "@/lib/db";
import { resolvePortfolioCoverUrl, resolvePortfolioImageUrl } from "@/lib/media";
import CustomerReviews from "@/components/CustomerReviews";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ArrowRightIcon,
  BoltIcon,
  FolderIcon,
  LineIcon,
  PackageIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/Icons";

// ISR: แคชหน้าเว็บล่วงหน้าบน Edge CDN 1 ชม. (และอัปเดตทันทีผ่าน On-Demand Revalidation)
export const revalidate = 3600;

const defaultServices = [
  { icon: "📗", name: "งานคำนวณและแบบจำลอง Excel", slug: "excel-models", format: "Excel .xlsx ผูกสูตร" },
  { icon: "📊", name: "การบัญชีและการเงิน", slug: "accounting", format: "สมุดรายวัน · งบการเงิน" },
  { icon: "📑", name: "แผนธุรกิจและการตลาด", slug: "business-plan", format: "BMC · 7Ps · แผนธุรกิจ" },
  { icon: "📈", name: "สถิติและการวิจัย SPSS", slug: "spss-research", format: "SPSS .sav · แปลผลวิจัย" },
  { icon: "📄", name: "รายงานและสารสนเทศ", slug: "reports", format: "Word .docx · จัดเล่ม APA" },
  { icon: "🎨", name: "งานนำเสนอ & Canva", slug: "presentation", format: "PowerPoint · Canva Deck" },
  { icon: "⚙️", name: "วิศวกรรมและวิชาคำนวณ", slug: "engineering", format: "โมเดลทดสอบ · คำนวณแล็บ" },
  { icon: "⚖️", name: "กฎหมายธุรกิจและการบัญชี", slug: "law", format: "Mind Map สรุปกฎหมาย" },
  { icon: "✏️", name: "แบบฝึกหัดและใบงาน", slug: "assignments", format: "วิธีทำละเอียด · ข้อสอบแล็บ" },
];

const formatMap: Record<string, string> = {
  "excel-models": "Excel .xlsx ผูกสูตร",
  accounting: "สมุดรายวัน · งบการเงิน",
  "business-plan": "BMC · 7Ps · แผนธุรกิจ",
  "spss-research": "SPSS .sav · แปลผลวิจัย",
  reports: "Word .docx · จัดเล่ม APA",
  presentation: "PowerPoint · Canva Deck",
  engineering: "โมเดลทดสอบ · คำนวณแล็บ",
  law: "Mind Map สรุปกฎหมาย",
  assignments: "วิธีทำละเอียด · ข้อสอบแล็บ",
};

const deliverables = [
  {
    href: "/portfolio/excel-models",
    icon: "📗",
    title: "Excel (.xlsx)",
    desc: "ผูกสูตรอัตโนมัติ, CVP, จุดคุ้มทุน, งบประมาณ, กราฟวิเคราะห์",
    accent: "from-emerald-50 to-white border-emerald-200/70 hover:border-emerald-400 text-emerald-700",
  },
  {
    href: "/portfolio/reports",
    icon: "📘",
    title: "Word (.docx)",
    desc: "รายงานวิชาการ, สารบัญอัตโนมัติ, อ้างอิง APA 7th จัดหน้าเป๊ะ",
    accent: "from-blue-50 to-white border-blue-200/70 hover:border-blue-400 text-blue-700",
  },
  {
    href: "/portfolio/presentation",
    icon: "🎨",
    title: "Canva / PPTX",
    desc: "สไลด์นำเสนอฝึกงาน, โครงงานธุรกิจ, Pitch Deck ดีไซน์ทันสมัย",
    accent: "from-violet-50 to-white border-violet-200/70 hover:border-violet-400 text-violet-700",
  },
  {
    href: "/portfolio/spss-research",
    icon: "📈",
    title: "SPSS (.sav)",
    desc: "รันสถิติ, Cronbach, t-test, ANOVA, Regression พร้อมบทแปลผล",
    accent: "from-amber-50 to-white border-amber-200/70 hover:border-amber-400 text-amber-700",
  },
  {
    href: "/portfolio/assignments",
    icon: "✏️",
    title: "ใบงาน & แบบฝึกหัด",
    desc: "แสดงวิธีทำละเอียดทุกขั้นตอน, ดิจิทัลลอจิก, ฐานข้อมูล, ข้อสอบแล็บ",
    accent: "from-rose-50 to-white border-rose-200/70 hover:border-rose-400 text-rose-700",
  },
];

const workflowSteps = [
  { num: "01", title: "ส่งโจทย์ทาง LINE", desc: "แจ้งรายละเอียด ไฟล์แนบ และวันกำหนดส่ง ประเมินราคาฟรี" },
  { num: "02", title: "ยืนยันคิวงาน", desc: "ตกลงขอบเขตชัดเจน รับรหัสติดตามงาน (HW-XXXX) ทันที" },
  { num: "03", title: "ติดตามแบบเรียลไทม์", desc: "เช็คความคืบหน้าได้ตลอด 24 ชม. ผ่านหน้าเช็คสถานะงาน" },
  { num: "04", title: "ตรวจรับ & ดาวน์โหลด", desc: "ตรวจงานให้เรียบร้อยตามบรีฟ พร้อมส่งไฟล์ฉบับสมบูรณ์" },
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
      ? categories.map((c) => ({
          icon: c.icon || "📁",
          name: c.name,
          slug: c.slug,
          format: formatMap[c.slug] || "ตัวอย่างผลงานจริง",
          count: c._count.portfolios,
        }))
      : defaultServices.map((s) => ({ ...s, count: 0 }));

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
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* ===== 1. Hero Section ===== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white border-b border-slate-100">
        <div className="absolute inset-0 bg-grid-slate pointer-events-none" />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center space-y-7">
          <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur border border-blue-200/80 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>เปิดรับคิวงานทุกสาขา · ประเมินราคาฟรี · ความลับ 100%</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
            ยกระดับทุกงานเอกสารและข้อมูล
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 mt-1">
              ด้วยมาตรฐานระดับมืออาชีพ
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            รับทำรายงานวิชาการ Excel ผูกสูตรคำนวณ งบการเงิน บัญชี วิจัยสถิติ SPSS
            และสไลด์นำเสนอ Canva ครบวงจร ส่งงานตรงเวลา ตรวจเช็คสถานะออนไลน์ได้ตลอด 24 ชม.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#06C755] hover:bg-[#05b24c] text-white px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold transition shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5"
            >
              <LineIcon className="w-5 h-5" />
              <span>สั่งงาน / ปรึกษาฟรีทาง LINE</span>
            </Link>
            <Link
              href="/portfolio"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold transition shadow-sm hover:-translate-y-0.5"
            >
              <FolderIcon className="w-4 h-4" />
              <span>ดูตัวอย่างผลงาน</span>
            </Link>
            <Link
              href="/client"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold border border-slate-200 transition shadow-xs"
            >
              <PackageIcon className="w-4 h-4 text-blue-600" />
              <span>เช็คสถานะงาน</span>
            </Link>
          </div>

          {/* Trust Metrics Bar */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto">
            {[
              { value: `${displayServices.length} หมวด`, label: "ครอบคลุมทุกสาขาวิชา" },
              { value: `${avgRating} / 5.0`, label: `จากรีวิวจริง (${initialReviews.length})` },
              { value: "100%", label: "รักษาความลับลูกค้า" },
              { value: "24 ชม.", label: "เช็คสถานะงานออนไลน์" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white/85 backdrop-blur rounded-2xl border border-slate-200/75 px-4 py-3.5 shadow-xs"
              >
                <p className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {stat.value}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 2. บริการทั้งหมด + แยกตามโปรแกรม ===== */}
      <section className="py-16 sm:py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-14">
          <div>
            <div className="text-center space-y-2 mb-10">
              <span className="inline-block text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full uppercase tracking-wider">
                Services &amp; Categories
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                บริการที่รับทำทั้งหมด
              </h2>
              <p className="text-slate-500 text-sm max-w-xl mx-auto">
                เลือกดูหมวดหมู่งานที่ต้องการ รองรับทั้งระดับมัธยม มหาวิทยาลัย ฝึกงาน และเอกสารธุรกิจ
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {displayServices.map((s) => (
                <Link
                  key={s.slug}
                  href={`/portfolio/${s.slug}`}
                  className="group bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg hover:shadow-blue-900/5 hover:border-blue-300 hover:-translate-y-0.5 transition flex flex-col justify-between gap-3 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-blue-50 transition duration-200">
                      {s.icon}
                    </span>
                    {s.count > 0 && (
                      <span className="text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded-full">
                        {s.count} ผลงาน
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition leading-snug">
                      {s.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">{s.format}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Software Deliverables */}
          <div className="pt-10 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                  Deliverables
                </span>
                <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
                  เลือกดูตามโปรแกรมและรูปแบบไฟล์
                </h3>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>ดูทุกหมวดหมู่</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {deliverables.map((d) => (
                <Link
                  key={d.href}
                  href={d.href}
                  className={`group bg-gradient-to-b ${d.accent} p-5 rounded-2xl border transition hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between gap-3`}
                >
                  <div className="space-y-2">
                    <span className="text-3xl block">{d.icon}</span>
                    <p className="text-sm font-bold text-slate-900">{d.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{d.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <span>ดูตัวอย่าง</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== 3. ผลงานล่าสุด ===== */}
      <section className="py-16 sm:py-20 px-6 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Featured Showcase
              </span>
              <h2 className="text-3xl font-bold text-slate-900 mt-1">
                ตัวอย่างผลงานล่าสุด
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                ผลงานจริงที่จัดทำและส่งมอบ คลิกเพื่อเปิดดูภาพขยายและรายละเอียดครบถ้วน
              </p>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold transition shadow-xs self-start sm:self-auto"
            >
              <span>ดูผลงานทั้งหมด</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {latestWorks.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-3xl border border-slate-200/80 max-w-lg mx-auto p-8 shadow-xs space-y-3">
              <span className="text-4xl block">✨</span>
              <p className="text-slate-900 font-bold text-base">
                พร้อมรับจัดทำงานทุกสาขาวิชา
              </p>
              <p className="text-slate-500 text-xs leading-relaxed">
                เลือกหมวดบริการด้านบน หรือส่งโจทย์เข้ามาปรึกษาและประเมินราคาฟรีทาง LINE ได้ทันทีครับ
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold px-6 py-2.5 rounded-xl text-xs transition shadow-sm"
                >
                  <LineIcon className="w-4 h-4" />
                  <span>สอบถามหรือสั่งงานผ่าน LINE</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestWorks.map((item) => {
                const thumbUrl =
                  resolvePortfolioCoverUrl(item.id, item.imageUrl, item.updatedAt) ||
                  (item.images[0]
                    ? resolvePortfolioImageUrl(item.images[0].id, item.images[0].imageUrl)
                    : null);
                const slideCount = item._count.images;

                return (
                  <Link
                    key={item.id}
                    href={`/portfolio/${item.category.slug}`}
                    className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition duration-300 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-slate-900 relative">
                      {thumbUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumbUrl}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                        </>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center gap-2">
                          <span className="text-5xl">{item.category.icon || "📁"}</span>
                          <span className="text-xs text-slate-500 font-medium">
                            {item.category.name}
                          </span>
                        </div>
                      )}

                      {slideCount > 1 && (
                        <span className="absolute top-3 right-3 bg-slate-950/75 backdrop-blur text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/15">
                          {slideCount} รูป
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
                          <span>{item.category.icon}</span>
                          <span>{item.category.name}</span>
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-blue-600 transition line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-400">คลิกเปิดดูในแกลเลอรี</span>
                        <span className="inline-flex items-center gap-1 text-blue-600 font-semibold group-hover:gap-1.5 transition-all">
                          <span>ดูรายละเอียด</span>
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

      {/* ===== 4. จุดเด่น + ขั้นตอนการสั่งงาน ===== */}
      <section className="py-16 sm:py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-16">
          <div>
            <div className="text-center space-y-2 mb-10">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Why Choose Us
              </span>
              <h2 className="text-3xl font-bold text-slate-900">
                มาตรฐานการทำงานที่คุณวางใจได้
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  Icon: BoltIcon,
                  tone: "bg-amber-50 text-amber-600 border-amber-100",
                  title: "ตรงเวลา รับงานด่วนได้",
                  desc: "วางแผนคิวงานเป็นระบบ ส่งมอบตรงกำหนดทุกออเดอร์ พร้อมรหัสเช็คสถานะออนไลน์ตลอด 24 ชม.",
                },
                {
                  Icon: SparklesIcon,
                  tone: "bg-blue-50 text-blue-600 border-blue-100",
                  title: "ละเอียด ถูกต้องตามหลักวิชาการ",
                  desc: "จัดรูปเล่มและคำนวณสูตรอย่างประณีต ตรวจทานก่อนส่งมอบทุกครั้ง ปรับแก้ได้ตามบรีฟที่ตกลง",
                },
                {
                  Icon: ShieldCheckIcon,
                  tone: "bg-emerald-50 text-emerald-600 border-emerald-100",
                  title: "ปลอดภัย เป็นความลับ 100%",
                  desc: "ไม่เปิดเผยชื่อ-นามสกุล สถาบัน หรือไฟล์ข้อมูลส่วนตัวของลูกค้าในหน้าเว็บไซต์หรือภายนอก",
                },
              ].map(({ Icon, tone, title, desc }) => (
                <div
                  key={title}
                  className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${tone}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg">{title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Step Process */}
          <div className="bg-slate-50 rounded-3xl border border-slate-200/80 p-7 sm:p-10">
            <div className="text-center space-y-1.5 mb-8">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Simple Workflow
              </span>
              <h3 className="text-2xl font-bold text-slate-900">
                สั่งงานง่ายๆ ใน 4 ขั้นตอน
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {workflowSteps.map((st) => (
                <div
                  key={st.num}
                  className="bg-white rounded-2xl border border-slate-200/70 p-5 space-y-2.5 shadow-xs"
                >
                  <span className="inline-block font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                    STEP {st.num}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">{st.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== 5. รีวิวจากลูกค้าจริง (SSR Hydrated) ===== */}
      <section className="py-16 sm:py-20 px-6 bg-slate-50/80 border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-2 mb-10">
            <span className="inline-block text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Customer Reviews
            </span>
            <h2 className="text-3xl font-bold text-slate-900">
              รีวิวและความประทับใจจากลูกค้า
            </h2>
            <p className="text-slate-500 text-sm max-w-xl mx-auto">
              เสียงตอบรับจริงจากผู้ที่ไว้วางใจให้ James Workspace ดูแลงาน
            </p>
          </div>

          <CustomerReviews initialReviews={initialReviews} />
        </div>
      </section>

      {/* ===== 6. Dark Premium CTA ===== */}
      <section className="relative overflow-hidden py-16 sm:py-20 px-6 bg-slate-950 text-white">
        <div className="absolute inset-0 bg-grid-white pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[260px] bg-blue-600/25 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            มีโจทย์งานหรือกำหนดส่งที่เร่งด่วนใช่ไหม?
          </h2>
          <p className="text-slate-300 text-base max-w-xl mx-auto leading-relaxed">
            ทักมาส่งรายละเอียดและปรึกษาประเมินราคาฟรีก่อนได้เลย ไม่มีค่าใช้จ่ายล่วงหน้า
            พร้อมเครื่องมือช่วยสรุปโจทย์ให้คุยจบไว
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#06C755] hover:bg-[#05b24c] text-white font-bold px-8 py-4 rounded-2xl text-base transition shadow-xl shadow-emerald-950/50 hover:-translate-y-0.5"
            >
              <LineIcon className="w-5 h-5" />
              <span>แอดไลน์สั่งงาน / ประเมินราคาฟรี</span>
            </Link>
            <Link
              href="/portfolio"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold px-7 py-4 rounded-2xl text-base transition"
            >
              <span>ดูตัวอย่างงานเพิ่มเติม</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
