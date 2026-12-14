"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon, LineIcon, MenuIcon } from "@/components/Icons";

const navLinks = [
  { href: "/", label: "หน้าแรก" },
  { href: "/portfolio", label: "ตัวอย่างผลงาน" },
  { href: "/blog", label: "บทความ & เทคนิค" },
  { href: "/client", label: "เช็คสถานะงาน" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="bg-white/85 backdrop-blur-xl border-b border-slate-200/75 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 shrink-0 focus:outline-none"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-sm shadow-blue-600/25 group-hover:scale-105 transition duration-200">
            JW
          </span>
          <div className="leading-tight">
            <span className="font-bold text-slate-900 text-base tracking-tight block">
              James <span className="text-blue-600">Workspace</span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium hidden sm:block">
              Academic &amp; Data Studio
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="เมนูหลัก" className="hidden md:flex items-center gap-1 bg-slate-100/70 p-1 rounded-2xl border border-slate-200/60">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-1.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-white text-blue-700 font-semibold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-sm shadow-emerald-600/20 hover:shadow-md hover:-translate-y-0.5"
          >
            <LineIcon className="w-4 h-4" />
            <span>สั่งงาน LINE</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "ปิดเมนูนำทาง" : "เปิดเมนูนำทาง"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
          >
            {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-1.5 shadow-lg animate-fade-in">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-2 w-full bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold py-3 rounded-xl text-sm transition mt-2 shadow-sm"
          >
            <LineIcon className="w-4 h-4" />
            <span>สั่งงาน / ปรึกษาฟรีทาง LINE</span>
          </Link>
        </div>
      )}
    </header>
  );
}
