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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-20">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-10 text-center space-y-5">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 font-bold text-2xl mx-auto">
          !
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900">
            เกิดข้อผิดพลาดชั่วคราว
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            ระบบไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองรีเฟรชใหม่อีกครั้ง หรือกลับไปที่หน้าแรกครับ
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-5 rounded-xl text-sm transition shadow-sm cursor-pointer"
          >
            ลองใหม่อีกครั้ง
          </button>
          <Link
            href="/"
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-3 px-5 rounded-xl text-sm transition"
          >
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  );
}
