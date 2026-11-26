"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const adminTabs = [
  { href: "/admin/dashboard", label: "📋 คิวงาน & ออเดอร์" },
  { href: "/admin/portfolio", label: "📸 ผลงาน & รีวิว" },
  { href: "/admin/blog", label: "📝 บทความ Blog" },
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
    <nav className="bg-white border-b border-gray-200/80 sticky top-0 z-40 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-x-auto">
          <Link
            href="/admin/dashboard"
            className="font-bold text-gray-900 text-base flex items-center gap-1.5 shrink-0 pr-2 border-r border-gray-200"
          >
            <span>⚙️</span>
            <span className="hidden sm:inline">Admin Workspace</span>
          </Link>

          <div className="flex items-center gap-1">
            {adminTabs.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition ${
                    active
                      ? "bg-blue-600 text-white shadow-xs font-semibold"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-blue-600 bg-gray-100 hover:bg-blue-50 px-3 py-2 rounded-xl transition"
          >
            <span>🌐 หน้าเว็บจริง ↗</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-2 rounded-xl transition disabled:opacity-60"
          >
            {isLoggingOut ? "กำลังออก..." : "🚪 ออกจากระบบ"}
          </button>
        </div>
      </div>
    </nav>
  );
}
