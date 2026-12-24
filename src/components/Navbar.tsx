"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { CloseIcon, LineIcon, MenuIcon } from "@/components/Icons";

const navLinks = [
  { href: "/", label: "หน้าแรก" },
  { href: "/portfolio", label: "ตัวอย่างผลงาน" },
  { href: "/client", label: "เช็คสถานะงาน" },
  { href: "/blog", label: "บทความ" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="bg-[var(--sheet)]/95 backdrop-blur-md border-b border-[var(--rule)] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Clean Brand Mark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 shrink-0 focus:outline-none"
        >
          <span className="w-8 h-8 rounded-lg bg-[var(--ink)] text-white font-bold text-xs flex items-center justify-center tracking-tight">
            TF
          </span>
          <span className="font-bold text-[var(--ink)] text-base sm:text-[17px] tracking-tight">
            {BRAND.name}
          </span>
        </Link>

        {/* Center: 4 Plain-Language Nav Links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-1"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-lg text-sm transition ${
                  active
                    ? "bg-[var(--paper-subtle)] text-[var(--ink)] font-semibold"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Unmistakable LINE CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-2 rounded-lg transition shadow-xs"
          >
            <LineIcon className="w-4 h-4" />
            <span className="hidden sm:inline">ติดต่องานทาง LINE</span>
            <span className="sm:hidden">ทัก LINE</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "ปิดเมนูนำทาง" : "เปิดเมนูนำทาง"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--rule)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--paper-subtle)] transition cursor-pointer"
          >
            {mobileOpen ? (
              <CloseIcon className="w-4 h-4" />
            ) : (
              <MenuIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[var(--sheet)] border-t border-[var(--rule)] px-4 py-3 animate-fade-in">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3.5 py-2.5 rounded-lg text-sm transition ${
                    active
                      ? "bg-[var(--paper-subtle)] text-[var(--ink)] font-semibold"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 w-full bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold py-2.5 rounded-lg text-sm transition"
          >
            <LineIcon className="w-4 h-4" />
            <span>ส่งโจทย์ประเมินราคาฟรีทาง LINE</span>
          </Link>
        </div>
      )}
    </header>
  );
}
