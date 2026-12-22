"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex items-center justify-center px-6 py-20">
      <div className="max-w-lg w-full bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--rule)]">
          <span className="font-ledger text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
            STATUS / 500
          </span>
          <span className="font-ledger text-xs text-[var(--ink-faint)]">
            TEMPORARY INTERRUPTION
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-snug">
            เกิดข้อผิดพลาดชั่วคราว
          </h1>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            ระบบไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองโหลดหน้านี้อีกครั้ง
            หรือกลับไปยังหน้าแรกเพื่อดำเนินการต่อ
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 bg-[var(--ink)] hover:bg-[#2B2B29] text-[var(--paper)] font-medium py-3 px-5 rounded-[3px] text-sm transition cursor-pointer"
          >
            ลองใหม่อีกครั้ง
          </button>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] border border-[var(--rule-strong)] font-medium py-3 px-5 rounded-[3px] text-sm transition"
          >
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  );
}
