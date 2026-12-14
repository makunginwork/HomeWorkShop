import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 font-bold text-2xl mx-auto">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">
              ไม่พบหน้าที่คุณต้องการ
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              ลิงก์นี้อาจถูกย้าย ลบออก หรือพิมพ์ URL ไม่ถูกต้อง คุณสามารถกลับไปหน้าแรกหรือเลือกดูตัวอย่างผลงานของเราได้ครับ
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-5 rounded-xl text-sm transition shadow-sm"
            >
              กลับหน้าแรก
            </Link>
            <Link
              href="/portfolio"
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-3 px-5 rounded-xl text-sm transition"
            >
              ดูผลงานทั้งหมด
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
