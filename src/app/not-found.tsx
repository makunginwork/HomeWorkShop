import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRightIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] p-8 sm:p-10 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--rule)]">
            <span className="font-ledger text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
              ERROR / 404
            </span>
            <span className="font-ledger text-xs text-[var(--ink-faint)]">
              DOCUMENT NOT FOUND
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-snug">
              ไม่พบหน้าที่คุณต้องการ
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              ลิงก์นี้อาจถูกย้าย ลบออก หรือพิมพ์ URL ไม่ถูกต้อง
              คุณสามารถกลับไปยังหน้าแรกหรือเปิดดูแฟ้มตัวอย่างผลงานทั้งหมดของเราได้
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[var(--ink)] hover:bg-[#2B2B29] text-[var(--paper)] font-medium py-3 px-5 rounded-[3px] text-sm transition"
            >
              <span>กลับหน้าแรก</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
            <Link
              href="/portfolio"
              className="flex-1 inline-flex items-center justify-center bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] border border-[var(--rule-strong)] font-medium py-3 px-5 rounded-[3px] text-sm transition"
            >
              ดูแฟ้มผลงานทั้งหมด
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
