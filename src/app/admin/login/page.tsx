"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { ShieldCheckIcon } from "@/components/Icons";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push("/admin/dashboard");
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
      }
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col items-center justify-center p-6">
      <div className="bg-[var(--sheet)] p-8 rounded-[3px] w-full max-w-sm border border-[var(--rule-strong)] space-y-6 animate-scale-up">
        <div className="border-b border-[var(--rule)] pb-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-ledger text-[11px] text-[var(--accent)]">
              ระบบจัดการหลังบ้าน
            </span>
            <div className="w-8 h-8 bg-[var(--paper-subtle)] border border-[var(--rule)] text-[var(--ink)] rounded-[2px] flex items-center justify-center">
              <ShieldCheckIcon className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h1 className="font-editorial text-2xl font-bold text-[var(--ink)] tracking-tight">
              {BRAND.name}
            </h1>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              ยืนยันตัวตนผู้ดูแลเพื่อเข้าสู่ระบบจัดการคิวงานและคลังผลงาน
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[var(--ink)]"
            >
              รหัสผ่านผู้ดูแลระบบ
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full bg-[var(--paper)] border border-[var(--rule-strong)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] py-3 pl-3.5 pr-14 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-medium px-2 py-1 rounded-[2px] cursor-pointer"
              >
                {showPassword ? "ซ่อน" : "ดู"}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-[#FDF2F1] border border-[var(--accent)] text-[var(--accent)] text-xs rounded-[3px] p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[var(--ink)] hover:bg-[#2a2a28] disabled:opacity-60 text-[var(--paper)] font-semibold py-3 rounded-[3px] text-sm transition cursor-pointer"
          >
            {isLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบผู้ดูแล"}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--rule)] text-center">
          <Link
            href="/"
            className="font-ledger text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] transition"
          >
            ← กลับสู่หน้าหลักเว็บไซต์
          </Link>
        </div>
      </div>
    </div>
  );
}
