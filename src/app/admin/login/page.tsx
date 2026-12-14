"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 bg-grid-white pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[300px] bg-blue-600/20 blur-3xl rounded-full pointer-events-none" />

      <div className="relative bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-200/80 space-y-6 animate-scale-up">
        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 bg-gradient-to-br from-slate-900 to-blue-700 text-white rounded-2xl flex items-center justify-center mx-auto shadow-md shadow-blue-900/20">
            <ShieldCheckIcon className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Admin Studio
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              เข้าสู่ระบบจัดการร้าน James Workspace
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="กรอกรหัสผ่านผู้ดูแลระบบ"
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl py-3.5 pl-4 pr-14 text-sm text-center focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 outline-none transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-semibold px-1.5 py-1 rounded cursor-pointer"
            >
              {showPassword ? "ซ่อน" : "ดู"}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition shadow-sm cursor-pointer"
          >
            {isLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบผู้ดูแล"}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-100 text-center">
          <Link
            href="/"
            className="text-xs text-slate-500 hover:text-blue-600 transition font-semibold"
          >
            ← กลับสู่หน้าหลักเว็บไซต์
          </Link>
        </div>
      </div>
    </div>
  );
}
