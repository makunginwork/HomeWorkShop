import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { ArrowUpRightIcon, ClockIcon, LineIcon, ShieldCheckIcon } from "@/components/Icons";

const categoryIndex = [
  { code: "01", name: "งานคำนวณและแบบจำลอง Excel", slug: "excel-models" },
  { code: "02", name: "การบัญชีและการเงิน", slug: "accounting" },
  { code: "03", name: "แผนธุรกิจและการตลาด", slug: "business-plan" },
  { code: "04", name: "สถิติและการวิจัย SPSS", slug: "spss-research" },
  { code: "05", name: "รายงานและสารสนเทศ", slug: "reports" },
  { code: "06", name: "งานนำเสนอ & Canva", slug: "presentation" },
  { code: "07", name: "วิศวกรรมและวิชาคำนวณ", slug: "engineering" },
  { code: "08", name: "กฎหมายธุรกิจและการบัญชี", slug: "law" },
  { code: "09", name: "แบบฝึกหัดและใบงาน", slug: "assignments" },
];

export default function Footer() {
  return (
    <footer className="bg-[#141413] text-[#F7F5F0] border-t border-[var(--rule-strong)] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Main Colophon Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-white/12">
          {/* Col 1: Brand & Standards */}
          <div className="md:col-span-4 py-10 md:pr-8 space-y-5">
            <div className="space-y-1.5">
              <Link
                href="/"
                className="font-editorial font-bold text-xl tracking-tight text-[#F7F5F0] inline-block"
              >
                {BRAND.name}
              </Link>
              <p className="font-ledger text-[11px] uppercase tracking-wider text-white/45">
                {BRAND.tagline}
              </p>
            </div>

            <p className="text-sm text-white/70 leading-relaxed">
              สตูดิโอรับจัดทำเอกสารวิชาการ รายงานจัดรูปเล่ม APA, Excel ผูกสูตร,
              บัญชีและการเงิน, วิเคราะห์สถิติ SPSS และสไลด์นำเสนอ
              พร้อมระบบติดตามสถานะงานออนไลน์
            </p>

            <div className="pt-2 space-y-2 border-t border-white/12 text-xs text-white/70">
              <div className="flex items-center gap-2">
                <ShieldCheckIcon className="w-3.5 h-3.5 text-[#F7F5F0] shrink-0" />
                <span>เก็บรักษาความลับข้อมูลลูกค้าทุกออเดอร์ 100%</span>
              </div>
              <div className="flex items-center gap-2">
                <ClockIcon className="w-3.5 h-3.5 text-[#F7F5F0] shrink-0" />
                <span>เวลาทำการ {BRAND.hours}</span>
              </div>
            </div>
          </div>

          {/* Col 2: 9-Category Service Index */}
          <div className="md:col-span-5 py-10 md:px-8 space-y-4">
            <h3 className="font-ledger text-[11px] uppercase tracking-widest text-white/45">
              สารบัญหมวดงาน (01 – 09)
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              {categoryIndex.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/portfolio/${cat.slug}`}
                    className="group inline-flex items-baseline gap-2 text-white/75 hover:text-[#F7F5F0] transition"
                  >
                    <span className="font-ledger text-[10px] text-white/40 group-hover:text-[#B83A2D] transition">
                      {cat.code}
                    </span>
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Navigation & Direct Line */}
          <div className="md:col-span-3 py-10 md:pl-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <h3 className="font-ledger text-[11px] uppercase tracking-widest text-white/45">
                นำทาง
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  { href: "/", label: "หน้าแรก" },
                  { href: "/portfolio", label: "แฟ้มตัวอย่างผลงาน" },
                  { href: "/client", label: "ตรวจสอบสถานะงาน" },
                  { href: "/blog", label: "บทความและคู่มือ" },
                  { href: "/contact", label: "ส่งโจทย์ประเมินราคา" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#F7F5F0] transition"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRightIcon className="w-3 h-3 opacity-50" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/12 space-y-3">
              <p className="text-xs text-white/60 leading-relaxed">
                ส่งโจทย์และกำหนดส่งเพื่อประเมินราคาเบื้องต้นฟรี ไม่มีค่าใช้จ่ายก่อนเริ่มงาน
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 w-full bg-[#F7F5F0] hover:bg-white text-[#161615] text-xs font-semibold px-4 py-2.5 rounded-[3px] transition"
              >
                <LineIcon className="w-3.5 h-3.5 text-[var(--line-brand)]" />
                <span>ติดต่อทาง LINE OA</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="py-5 border-t border-white/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/45">
          <p className="font-ledger">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p>ทุกไฟล์และข้อมูลผู้ว่าจ้างถูกจัดเก็บเป็นความลับอย่างเคร่งครัด</p>
        </div>
      </div>
    </footer>
  );
}
