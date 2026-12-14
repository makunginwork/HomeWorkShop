"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLinkIcon } from "@/components/Icons";

const adminTabs = [
  { href: "/admin/dashboard", label: "คิวงาน & ออเดอร์", icon: "📋" },
  { href: "/admin/portfolio", label: "ผลงาน & รีวิว", icon: "📸" },
  { href: "/admin/blog", label: "บทความ Blog", icon: "📝" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="bg-white/90 backdrop-blur-xl border-b border-slate-200/80 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
          <Link
            href="/admin/dashboard"
            className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2 shrink-0 pr-3 border-r border-slate-200"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-900 to-blue-700 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              JW
            </span>
            <span className="hidden sm:inline">Admin Studio</span>
          </Link>

          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            {adminTabs.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition flex items-center gap-1.5 ${
                    active
                      ? "bg-white text-slate-900 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 bg-slate-100 hover:bg-blue-50 px-3.5 py-2 rounded-xl transition"
          >
            <span>หน้าเว็บจริง</span>
            <ExternalLinkIcon className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 px-3.5 py-2 rounded-xl transition disabled:opacity-60 cursor-pointer"
          >
            {isLoggingOut ? "กำลังออก..." : "ออกจากระบบ"}
          </button>
        </div>
      </div>
    </nav>
  );
}
