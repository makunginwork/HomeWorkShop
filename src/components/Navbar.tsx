"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { CloseIcon, LineIcon, MenuIcon } from "@/components/Icons";

const navLinks = [
  { href: "/", label: "หน้าแรก" },
  { href: "/portfolio", label: "ตัวอย่างผลงาน" },
  { href: "/blog", label: "บทความ & เทคนิค" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="bg-[var(--paper)]/95 backdrop-blur-sm border-b border-[var(--rule-strong)] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Left: Typographic Wordmark */}
        <Link
          href="/"
          className="group inline-flex items-center gap-3 shrink-0 focus:outline-none justify-self-start"
        >
          <span className="font-editorial font-bold text-[var(--ink)] text-base sm:text-lg tracking-tight">
            {BRAND.name}
          </span>
          <span
            aria-hidden="true"
            className="hidden lg:inline-block h-4 w-px bg-[var(--rule-strong)]"
          />
          <span className="hidden lg:inline-block text-xs text-[var(--ink-muted)] font-normal">
            {BRAND.tagline}
          </span>
        </Link>

        {/* Center: Clean Editorial Navigation */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 h-full"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center h-full text-sm transition border-b-2 ${
                  active
                    ? "border-[var(--ink)] text-[var(--ink)] font-semibold"
                    : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--rule-strong)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Tracking Link + Sharp LINE CTA + Mobile Toggle */}
        <div className="flex items-center justify-end gap-3 sm:gap-4">
          <Link
            href="/client"
            className={`hidden md:inline-flex items-center font-ledger text-xs tracking-wide transition pb-0.5 border-b ${
              isActive("/client")
                ? "border-[var(--accent)] text-[var(--ink)] font-semibold"
                : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--rule-strong)]"
            }`}
          >
            เช็คสถานะงาน
          </Link>

          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center gap-2 bg-[var(--ink)] hover:bg-[#2B2B29] text-[var(--paper)] text-xs sm:text-sm font-medium px-4 py-2 rounded-[3px] border border-[var(--ink)] transition"
          >
            <LineIcon className="w-3.5 h-3.5 text-[var(--line-brand)]" />
            <span>ติดต่อทาง LINE</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "ปิดเมนูนำทาง" : "เปิดเมนูนำทาง"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[3px] border border-[var(--rule-strong)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--paper-subtle)] transition cursor-pointer"
          >
            {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[var(--paper)] border-t border-[var(--rule)] px-4 sm:px-6 py-4 animate-fade-in">
          <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
            {[...navLinks, { href: "/client", label: "เช็คสถานะงาน" }].map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between py-3 text-sm transition ${
                    active
                      ? "text-[var(--ink)] font-semibold"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span className="font-ledger text-[10px] uppercase tracking-wider text-[var(--accent)]">
                      ACTIVE
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-4 flex items-center justify-center gap-2 w-full bg-[var(--ink)] hover:bg-[#2B2B29] text-[var(--paper)] font-medium py-3 rounded-[3px] text-sm transition"
          >
            <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
            <span>ส่งโจทย์ประเมินราคาทาง LINE</span>
          </Link>
        </div>
      )}
    </header>
  );
}
