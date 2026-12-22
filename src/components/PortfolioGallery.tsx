"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { PortfolioItem, PortfolioImage } from "@/types";
import {
  ArrowUpRightIcon,
  CloseIcon,
  LineIcon,
  SearchIcon,
} from "@/components/Icons";

type PortfolioWithImages = PortfolioItem & {
  images?: PortfolioImage[];
};

type Props = {
  portfolios: PortfolioWithImages[];
  categoryName: string;
  categoryIcon?: string | null;
  categoryCode?: string;
  categoryIndex?: string;
};

export default function PortfolioGallery({
  portfolios,
  categoryName,
  categoryCode = "WORK",
  categoryIndex = "01",
}: Props) {
  const [selectedPortfolio, setSelectedPortfolio] =
    useState<PortfolioWithImages | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);

  const touchStartX = useRef<number | null>(null);

  const getImages = useCallback((item: PortfolioWithImages | null): string[] => {
    if (!item) return [];
    const list: string[] = [];
    if (item.images && item.images.length > 0) {
      item.images.forEach((img) => {
        if (img.imageUrl) list.push(img.imageUrl);
      });
    }
    if (list.length === 0 && item.imageUrl) {
      list.push(item.imageUrl);
    }
    return list;
  }, []);

  const openLightbox = (item: PortfolioWithImages) => {
    setSelectedPortfolio(item);
    setCurrentImageIndex(0);
    setIsZoomed(false);
  };

  const closeLightbox = () => {
    setSelectedPortfolio(null);
    setCurrentImageIndex(0);
    setIsZoomed(false);
  };

  const activeImages = getImages(selectedPortfolio);

  const prevImage = useCallback(() => {
    if (activeImages.length <= 1) return;
    setIsZoomed(false);
    setCurrentImageIndex((prev) =>
      prev === 0 ? activeImages.length - 1 : prev - 1
    );
  }, [activeImages.length]);

  const nextImage = useCallback(() => {
    if (activeImages.length <= 1) return;
    setIsZoomed(false);
    setCurrentImageIndex((prev) =>
      prev === activeImages.length - 1 ? 0 : prev + 1
    );
  }, [activeImages.length]);

  useEffect(() => {
    if (!selectedPortfolio) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomed) setIsZoomed(false);
        else closeLightbox();
      } else if (e.key === "ArrowLeft") {
        prevImage();
      } else if (e.key === "ArrowRight") {
        nextImage();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPortfolio, isZoomed, prevImage, nextImage]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isZoomed || activeImages.length <= 1) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || isZoomed) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) prevImage();
      else nextImage();
    }
  };

  if (portfolios.length === 0) {
    return (
      <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] max-w-xl p-8 sm:p-10 space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3 font-ledger text-xs text-[var(--ink-faint)]">
          <span>
            SPECIMEN {categoryIndex} / {categoryCode}
          </span>
          <span>กำลังอัปเดตแฟ้ม</span>
        </div>
        <div className="space-y-2">
          <p className="font-editorial text-xl font-bold text-[var(--ink)]">
            ยังไม่มีตัวอย่างงานสาธารณะในหมวด {categoryName}
          </p>
          <p className="text-[var(--ink-muted)] text-sm leading-[1.8]">
            เนื่องจากงานส่วนใหญ่ของลูกค้าต้องเก็บรักษาความลับ แอดมินจึงทยอยคัดเฉพาะชิ้นงานที่ลบข้อมูลส่วนบุคคลเรียบร้อยแล้วมาลงแสดง คุณสามารถทัก LINE ส่งโจทย์เพื่อปรึกษาและขอดูแนวทางงานได้เลย
          </p>
        </div>
        <div className="pt-1">
          <Link
            href={`/contact?category=${encodeURIComponent(categoryName)}`}
            className="inline-flex items-center gap-2.5 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-5 py-3 rounded-[3px] text-sm transition"
          >
            <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
            <span>ส่งโจทย์สอบถามทาง LINE</span>
          </Link>
        </div>
      </div>
    );
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredPortfolios = normalizedSearch
    ? portfolios.filter(
        (p) =>
          p.title.toLowerCase().includes(normalizedSearch) ||
          (p.description && p.description.toLowerCase().includes(normalizedSearch))
      )
    : portfolios;

  return (
    <>
      {/* Filter & Count Bar */}
      {portfolios.length >= 2 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8 pb-4 border-b border-[var(--rule)]">
          <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
            แสดง{" "}
            <span className="font-ledger font-semibold text-[var(--ink)]">
              {filteredPortfolios.length}
            </span>{" "}
            จาก{" "}
            <span className="font-ledger font-semibold text-[var(--ink)]">
              {portfolios.length}
            </span>{" "}
            ผลงานในหมวด {categoryName}
          </p>
          <div className="relative w-full sm:w-80">
            <SearchIcon className="w-4 h-4 text-[var(--ink-faint)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่องานหรือคำสำคัญ..."
              className="w-full bg-[var(--sheet)] border border-[var(--rule-strong)] rounded-[3px] pl-9 pr-9 py-2 text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] outline-none transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] hover:text-[var(--ink)] p-1 cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Portfolio Exhibition Plates */}
      {filteredPortfolios.length === 0 ? (
        <div className="text-center py-14 bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)]">
          <p className="text-sm font-semibold text-[var(--ink)]">
            ไม่พบผลงานที่ตรงกับ &ldquo;{searchTerm}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="mt-3 text-xs text-[var(--accent)] hover:underline font-medium cursor-pointer"
          >
            ล้างคำค้นหา
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPortfolios.map((item, idx) => {
            const itemImages = getImages(item);
            const coverImage = itemImages[0] || null;
            const hasMultipleImages = itemImages.length > 1;
            const plateNum = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={item.id}
                onClick={() => openLightbox(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLightbox(item);
                  }
                }}
                className="group bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] hover:border-[var(--ink)] transition overflow-hidden cursor-pointer flex flex-col focus:outline-none focus:ring-2 focus:ring-[var(--ink)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#121211]">
                  {coverImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="w-full h-full bg-[var(--paper-subtle)] flex flex-col justify-between p-5"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(to bottom, transparent, transparent 23px, rgba(22, 22, 21, 0.06) 24px)",
                      }}
                    >
                      <span className="font-ledger text-[10px] tracking-[0.14em] text-[var(--ink-faint)]">
                        PLATE {plateNum}
                      </span>
                      <p className="font-ledger text-2xl font-semibold text-[var(--ink)]">
                        {categoryIndex} / {categoryCode}
                      </p>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {categoryName}
                      </span>
                    </div>
                  )}

                  {hasMultipleImages && (
                    <span className="absolute top-3 right-3 bg-[var(--ink)]/90 text-[var(--paper)] font-ledger text-[11px] px-2.5 py-0.5 rounded-[2px]">
                      {itemImages.length} รูป
                    </span>
                  )}

                  <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition duration-200">
                    <span className="bg-[var(--sheet)] text-[var(--ink)] border border-[var(--rule-strong)] text-[11px] font-medium px-2.5 py-1 rounded-[2px]">
                      คลิกเปิดตรวจภาพเต็ม
                    </span>
                  </div>
                </div>

                <div className="p-5 border-t border-[var(--rule)] flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="font-ledger text-[10px] tracking-[0.12em] text-[var(--ink-faint)]">
                      PLATE {plateNum} · {categoryCode}
                    </p>
                    <h3 className="font-semibold text-[var(--ink)] text-sm sm:text-base group-hover:text-[var(--accent)] transition line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs">
                    <span className="font-ledger text-[var(--ink-faint)]">
                      {hasMultipleImages
                        ? `${itemImages.length} แผ่นงาน`
                        : "1 แผ่นงาน"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--ink)] font-medium group-hover:text-[var(--accent)] transition">
                      <span>เปิดดู</span>
                      <ArrowUpRightIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Inspection Desk Lightbox (#121211 Charcoal Stage + Warm Paper Sidebar) */}
      {selectedPortfolio && (
        <div
          className="fixed inset-0 z-50 bg-[#121211]/92 flex items-center justify-center p-2 sm:p-6 animate-fade-in"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={selectedPortfolio.title}
        >
          <div
            className="bg-[var(--sheet)] border border-white/15 rounded-[3px] max-w-6xl w-full max-h-[94vh] flex flex-col lg:flex-row overflow-hidden animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Charcoal Inspection Desk + Filmstrip */}
            <div className="flex-1 bg-[#121211] flex flex-col min-h-[44vh] lg:min-h-[74vh] relative select-none">
              <div
                className="flex-1 flex items-center justify-center relative overflow-auto p-4 sm:p-6"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {activeImages.length > 0 ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImages[currentImageIndex]}
                      alt={`${selectedPortfolio.title} — ภาพที่ ${currentImageIndex + 1}`}
                      onClick={() => setIsZoomed((z) => !z)}
                      className={`transition-all duration-300 rounded-[2px] ${
                        isZoomed
                          ? "w-[165%] max-w-none cursor-zoom-out"
                          : "max-h-[60vh] lg:max-h-[70vh] max-w-full object-contain cursor-zoom-in"
                      }`}
                    />

                    {activeImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={prevImage}
                          aria-label="ภาพก่อนหน้า"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[3px] bg-[#121211]/85 hover:bg-[#1e1e1c] text-[var(--paper)] flex items-center justify-center border border-white/20 transition cursor-pointer"
                        >
                          &lsaquo;
                        </button>
                        <button
                          type="button"
                          onClick={nextImage}
                          aria-label="ภาพถัดไป"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[3px] bg-[#121211]/85 hover:bg-[#1e1e1c] text-[var(--paper)] flex items-center justify-center border border-white/20 transition cursor-pointer"
                        >
                          &rsaquo;
                        </button>
                      </>
                    )}

                    {/* Top Controls */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                      <span className="bg-[#121211]/85 text-[var(--paper)] font-ledger text-xs px-3 py-1 rounded-[2px] border border-white/15 pointer-events-auto">
                        {String(currentImageIndex + 1).padStart(2, "0")} /{" "}
                        {String(activeImages.length).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsZoomed((z) => !z)}
                        className="bg-[#121211]/85 hover:bg-[#1e1e1c] text-[var(--paper)] text-xs font-medium px-3 py-1 rounded-[2px] border border-white/15 transition pointer-events-auto cursor-pointer"
                      >
                        {isZoomed ? "ย่อภาพ (100%)" : "ซูมขยาย"}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-white/60 p-10 space-y-2">
                    <p className="font-ledger text-2xl text-white/80">
                      {categoryIndex} / {categoryCode}
                    </p>
                    <p className="text-sm">ผลงานนี้ไม่มีภาพตัวอย่าง</p>
                  </div>
                )}
              </div>

              {/* Sharp Thumbnail Filmstrip */}
              {activeImages.length > 1 && (
                <div className="bg-[#181817] border-t border-white/10 px-4 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {activeImages.map((imgUrl, idx) => {
                    const isCurrent = idx === currentImageIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setIsZoomed(false);
                          setCurrentImageIndex(idx);
                        }}
                        className={`relative w-14 h-10 rounded-[2px] overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                          isCurrent
                            ? "border-[var(--accent)] opacity-100"
                            : "border-white/15 opacity-55 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`thumbnail-${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Warm Paper Detail Sidebar */}
            <div className="w-full lg:w-96 bg-[var(--sheet)] text-[var(--ink)] flex flex-col max-h-[42vh] lg:max-h-full border-t lg:border-t-0 lg:border-l border-[var(--rule)]">
              <div className="p-5 border-b border-[var(--rule)] flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <p className="font-ledger text-[11px] tracking-[0.12em] text-[var(--accent)]">
                    {categoryCode} · {categoryName}
                  </p>
                  <h2 className="font-editorial text-lg font-bold text-[var(--ink)] leading-snug">
                    {selectedPortfolio.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="ปิดหน้าต่าง"
                  className="w-9 h-9 rounded-[3px] border border-[var(--rule)] hover:border-[var(--ink)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 flex-1 overflow-y-auto space-y-5">
                {selectedPortfolio.description ? (
                  <div className="space-y-1.5">
                    <p className="font-ledger text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                      รายละเอียดผลงาน
                    </p>
                    <p className="text-sm text-[var(--ink-muted)] leading-[1.8] whitespace-pre-wrap">
                      {selectedPortfolio.description}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--ink-faint)]">
                    ตัวอย่างผลงานจริงในหมวด {categoryName}
                  </p>
                )}

                <div className="bg-[var(--paper-subtle)] rounded-[3px] border border-[var(--rule)] p-4 text-xs text-[var(--ink-muted)] space-y-1.5">
                  <p className="font-semibold text-[var(--ink)]">
                    ต้องการงานรูปแบบนี้หรือหัวข้อใกล้เคียง?
                  </p>
                  <p className="leading-relaxed">
                    กดปุ่มด้านล่างเพื่อส่งชื่อชิ้นงานนี้เป็นตัวอย่างอ้างอิงให้แอดมินประเมินราคาฟรีได้เลยครับ
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 border-t border-[var(--rule)] bg-[var(--paper)]">
                <Link
                  href={`/contact?category=${encodeURIComponent(categoryName)}&ref=${encodeURIComponent(selectedPortfolio.title)}`}
                  className="flex items-center justify-center gap-2.5 w-full bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium py-3 px-4 rounded-[3px] text-sm transition"
                >
                  <LineIcon className="w-4 h-4 text-[var(--line-brand)]" />
                  <span>สั่งทำงานแนวนี้ทาง LINE</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
