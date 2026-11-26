import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <Link
              href="/"
              className="font-bold text-gray-900 text-base inline-flex items-center gap-1.5"
            >
              <span>📝</span>
              <span>
                James <span className="text-blue-600">Workspace</span>
              </span>
            </Link>
            <p className="text-xs text-gray-400 mt-1">
              รับทำงานวิชาการ รายงาน Excel SPSS บัญชี สไลด์ Canva ส่งตรงเวลา ปลอดภัย 100%
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-gray-500">
            <Link href="/portfolio" className="hover:text-blue-600 transition">
              ตัวอย่างผลงาน
            </Link>
            <Link href="/client" className="hover:text-blue-600 transition">
              เช็คสถานะงาน
            </Link>
            <Link href="/blog" className="hover:text-blue-600 transition">
              บทความ & เทคนิค
            </Link>
            <Link href="/contact" className="hover:text-green-600 transition">
              ติดต่อสั่งงาน LINE
            </Link>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} James Workspace. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
