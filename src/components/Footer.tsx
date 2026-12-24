import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { ClockIcon, LineIcon, ShieldCheckIcon } from "@/components/Icons";

export default function Footer() {
  return (
    <footer className="bg-[var(--sheet)] border-t border-[var(--rule)] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[var(--rule)]">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 focus:outline-none"
            >
              <span className="w-7 h-7 rounded-lg bg-[var(--ink)] text-white font-bold text-xs flex items-center justify-center">
                TF
              </span>
              <span className="font-bold text-base text-[var(--ink)] tracking-tight">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-md">
              สตูดิโอจัดการเอกสารธุรกิจ จัดรูปเล่มมาตรฐาน โมเดล Excel ผูกสูตร
              การบัญชีและการเงิน วิเคราะห์สถิติ SPSS และออกแบบสไลด์นำเสนอ
              พร้อมระบบติดตามสถานะงานออนไลน์
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[var(--ink-faint)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheckIcon className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                <span>รักษาความลับข้อมูล 100%</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                <span>{BRAND.hours}</span>
              </span>
            </div>
          </div>

          {/* Main Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-[var(--ink)]">เมนูหลัก</h3>
            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              {[
                { href: "/", label: "หน้าแรก" },
                { href: "/portfolio", label: "ตัวอย่างผลงานจริง" },
                { href: "/client", label: "เช็คสถานะงาน" },
                { href: "/blog", label: "บทความและคู่มือ" },
                { href: "/contact", label: "ติดต่องาน / ประเมินราคา" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[var(--ink)] transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold text-[var(--ink)]">
              สอบถามและประเมินราคาฟรี
            </h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              ส่งรายละเอียดงานและกำหนดส่งผ่าน LINE OA เพื่อรับการประเมินราคาก่อนเริ่มงาน ไม่มีค่าใช้จ่ายล่วงหน้า
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition"
            >
              <LineIcon className="w-4 h-4" />
              <span>ทักแชท LINE OA</span>
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--ink-faint)]">
          <p className="font-ledger">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p>ทุกไฟล์และข้อมูลผู้ว่าจ้างถูกจัดเก็บเป็นความลับอย่างเคร่งครัด</p>
        </div>
      </div>
    </footer>
  );
}
