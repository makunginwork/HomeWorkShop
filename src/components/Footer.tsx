import Link from "next/link";
import { ClockIcon, LineIcon, ShieldCheckIcon } from "@/components/Icons";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900 mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                JW
              </span>
              <span className="font-bold text-white text-lg tracking-tight">
                James <span className="text-blue-400">Workspace</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              บริการรับทำงานเอกสารวิชาการ รายงาน Word, Excel ผูกสูตร, บัญชีการเงิน,
              วิเคราะห์ข้อมูล SPSS และออกแบบสไลด์ Canva ส่งตรงเวลา พร้อมระบบติดตามสถานะออนไลน์
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <ShieldCheckIcon className="w-4 h-4" />
                ความลับ 100%
              </span>
              <span className="inline-flex items-center gap-1.5 text-blue-300">
                <ClockIcon className="w-4 h-4" />
                ตอบแชททุกวัน 09:00 – 22:00 น.
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              เมนูหลัก
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition">
                  หน้าแรก
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-white transition">
                  ตัวอย่างผลงาน
                </Link>
              </li>
              <li>
                <Link href="/client" className="hover:text-white transition">
                  เช็คสถานะงาน
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition">
                  บทความ &amp; เทคนิค
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Services */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              หมวดงานยอดนิยม
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/portfolio/excel-models" className="hover:text-white transition">
                  Excel ผูกสูตร &amp; แบบจำลอง
                </Link>
              </li>
              <li>
                <Link href="/portfolio/accounting" className="hover:text-white transition">
                  การบัญชีและการเงิน
                </Link>
              </li>
              <li>
                <Link href="/portfolio/spss-research" className="hover:text-white transition">
                  สถิติและการวิจัย SPSS
                </Link>
              </li>
              <li>
                <Link href="/portfolio/presentation" className="hover:text-white transition">
                  สไลด์นำเสนอ &amp; Canva
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              ติดต่อสั่งงาน
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              ส่งโจทย์ประเมินราคาฟรี ไม่มีค่าใช้จ่ายก่อนเริ่มงาน
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              <LineIcon className="w-4 h-4" />
              <span>ทักแชท LINE OA</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} James Workspace. All rights reserved.</p>
          <p>ข้อมูลลูกค้าทุกออเดอร์ถูกเก็บรักษาเป็นความลับอย่างเคร่งครัด</p>
        </div>
      </div>
    </footer>
  );
}
