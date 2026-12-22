"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { ExternalLinkIcon } from "@/components/Icons";

const adminTabs = [
  { href: "/admin/dashboard", label: "คิวงาน & ออเดอร์", code: "01" },
  { href: "/admin/portfolio", label: "ผลงาน & รีวิว", code: "02" },
  { href: "/admin/blog", label: "บทความ", code: "03" },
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
    <nav className="bg-[var(--sheet)] border-b border-[var(--rule-strong)] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar h-full">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2.5 shrink-0 pr-5 border-r border-[var(--rule)]"
          >
            <span className="font-editorial font-bold text-[var(--ink)] text-sm sm:text-base tracking-tight">
              {BRAND.name}
            </span>
            <span className="hidden sm:inline font-ledger text-[11px] text-[var(--ink-faint)] border border-[var(--rule)] px-2 py-0.5 rounded-[2px]">
              หลังบ้าน
            </span>
          </Link>

          <div className="flex items-center gap-1 h-full">
            {adminTabs.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`h-full px-3.5 text-xs sm:text-sm whitespace-nowrap transition inline-flex items-center gap-2 border-b-2 ${
                    active
                      ? "border-[var(--ink)] text-[var(--ink)] font-semibold"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span className="font-ledger text-[11px] text-[var(--ink-faint)]">
                    {tab.code}
                  </span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 rounded-[3px] transition"
          >
            <span>หน้าเว็บจริง</span>
            <ExternalLinkIcon className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="text-xs font-semibold text-[var(--accent)] bg-[var(--sheet)] hover:bg-[#FDF2F1] border border-[var(--accent)]/40 hover:border-[var(--accent)] px-3.5 py-1.5 rounded-[3px] transition disabled:opacity-60 cursor-pointer"
          >
            {isLoggingOut ? "กำลังออก..." : "ออกจากระบบ"}
          </button>
        </div>
      </div>
    </nav>
  );
}
