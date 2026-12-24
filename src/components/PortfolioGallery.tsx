"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { PortfolioItem, PortfolioImage } from "@/types";
import { formatCategoryName, formatPortfolioTitle } from "@/lib/brand";
import {
  ArrowRightIcon,
  CloseIcon,
  LineIcon,
  SearchIcon,
} from "@/components/Icons";

export type PortfolioGalleryItem = PortfolioItem & {
  images?: PortfolioImage[];
  category?: {
    name: string;
    slug: string;
  };
};

type Props = {
  portfolios: PortfolioGalleryItem[];
  categoryName?: string;
  showCategoryFilter?: boolean;
};

export default function PortfolioGallery({
  portfolios,
  categoryName,
  showCategoryFilter = false,
}: Props) {
  const [selectedPortfolio, setSelectedPortfolio] =
    useState<PortfolioGalleryItem | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);

  const touchStartX = useRef<number | null>(null);

  const getImages = useCallback((item: PortfolioGalleryItem | null): string[] => {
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

  const openLightbox = (item: PortfolioGalleryItem) => {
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

  const getItemCategoryLabel = (item: PortfolioGalleryItem) => {
    if (item.category) {
      return formatCategoryName(item.category.slug, item.category.name);
    }
    return categoryName || "ตัวอย่างผลงาน";
  };

  if (portfolios.length === 0) {
    return (
      <div className="bg-[var(--sheet)] rounded-xl border border-[var(--rule)] max-w-xl p-7 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[var(--ink)]">
          ยังไม่มีตัวอย่างภาพสาธารณะในหมวดนี้
        </h3>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          เนื่องจากไฟล์งานส่วนใหญ่ของลูกค้าเป็นข้อมูลความลับ ทีมงานจึงแสดงเฉพาะตัวอย่างที่ลบข้อมูลส่วนบุคคลแล้ว คุณสามารถทัก LINE ส่งรายละเอียดงานเพื่อสอบถามและประเมินราคาฟรีได้เลยครับ
        </p>
        <div className="pt-1">
          <Link
            href={
              categoryName
                ? `/contact?category=${encodeURIComponent(categoryName)}`
                : "/contact"
            }
            className="inline-flex items-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition"
          >
            <LineIcon className="w-4 h-4" />
            <span>ทัก LINE ส่งรายละเอียดงาน</span>
          </Link>
        </div>
      </div>
    );
  }

  // Build filter pills ONLY for categories that actually contain published works
  const availableCategories = showCategoryFilter
    ? Array.from(
        new Map(
          portfolios
            .filter((p) => p.category)
            .map((p) => [
              p.category!.slug,
              {
                slug: p.category!.slug,
                name: formatCategoryName(p.category!.slug, p.category!.name),
                count: portfolios.filter(
                  (item) => item.category?.slug === p.category!.slug
                ).length,
              },
            ])
        ).values()
      )
    : [];

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredPortfolios = portfolios.filter((p) => {
    if (
      showCategoryFilter &&
      activeCategorySlug !== "all" &&
      p.category?.slug !== activeCategorySlug
    ) {
      return false;
    }
    if (!normalizedSearch) return true;
    const displayTitle = formatPortfolioTitle(p.title).toLowerCase();
    return (
      displayTitle.includes(normalizedSearch) ||
      (p.description && p.description.toLowerCase().includes(normalizedSearch))
    );
  });

  const isSingleFeature = filteredPortfolios.length === 1 && !normalizedSearch;

  return (
    <>
      {/* Optional Category Filter Pills (only when 2+ categories have real items) & Search (when 4+ items) */}
      {(availableCategories.length > 1 || portfolios.length >= 4) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          {availableCategories.length > 1 ? (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveCategorySlug("all")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  activeCategorySlug === "all"
                    ? "bg-[var(--ink)] text-white"
                    : "bg-[var(--sheet)] border border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                ทั้งหมด ({portfolios.length})
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setActiveCategorySlug(cat.slug)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    activeCategorySlug === cat.slug
                      ? "bg-[var(--ink)] text-white"
                      : "bg-[var(--sheet)] border border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          ) : (
            <div />
          )}

          {portfolios.length >= 4 && (
            <div className="relative w-full sm:w-72">
              <SearchIcon className="w-4 h-4 text-[var(--ink-faint)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ค้นหาตัวอย่างผลงาน..."
                className="w-full bg-[var(--sheet)] border border-[var(--rule)] rounded-lg pl-9 pr-9 py-2 text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] outline-none transition"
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
          )}
        </div>
      )}

      {/* Portfolio Cards */}
      {filteredPortfolios.length === 0 ? (
        <div className="text-center py-12 bg-[var(--sheet)] rounded-xl border border-[var(--rule)]">
          <p className="text-sm font-semibold text-[var(--ink)]">
            ไม่พบผลงานที่ตรงกับ &ldquo;{searchTerm}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setActiveCategorySlug("all");
            }}
            className="mt-2.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
          >
            แสดงผลงานทั้งหมด
          </button>
        </div>
      ) : isSingleFeature ? (
        /* Clean Horizontal Feature Card when 1 showcase work is present */
        (() => {
          const item = filteredPortfolios[0];
          const itemImages = getImages(item);
          const coverImage = itemImages[0] || null;
          const displayTitle = formatPortfolioTitle(item.title);
          const catLabel = getItemCategoryLabel(item);

          return (
            <article
              onClick={() => openLightbox(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(item);
                }
              }}
              className="group grid grid-cols-1 lg:grid-cols-12 bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] hover:border-[var(--rule-strong)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] transition overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--ink)]"
            >
              <div className="lg:col-span-7 aspect-[16/10] bg-[#18181B] overflow-hidden relative">
                {coverImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={coverImage}
                    alt={displayTitle}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-[var(--paper-subtle)] flex items-center justify-center text-sm text-[var(--ink-muted)]">
                    {catLabel}
                  </div>
                )}

                {itemImages.length > 1 && (
                  <span className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-xs text-white font-ledger text-xs px-3 py-1 rounded-full">
                    {itemImages.length} รูปภาพ
                  </span>
                )}
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <span className="inline-block text-xs font-medium text-[var(--ink-muted)] bg-[var(--paper-subtle)] px-3 py-1 rounded-full">
                    {catLabel}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-[var(--ink)] leading-snug">
                    {displayTitle}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-[var(--ink-muted)] leading-relaxed line-clamp-4">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--rule)] text-sm font-semibold text-[var(--ink)]">
                  <span>
                    คลิกเปิดดูตัวอย่างทั้งหมด ({itemImages.length || 1} รูป)
                  </span>
                  <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </article>
          );
        })()
      ) : (
        /* Clean Multi-Item Grid (Max 3 Data Points per Card) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPortfolios.map((item) => {
            const itemImages = getImages(item);
            const coverImage = itemImages[0] || null;
            const displayTitle = formatPortfolioTitle(item.title);
            const catLabel = getItemCategoryLabel(item);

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
                className="group bg-[var(--sheet)] rounded-xl border border-[var(--rule)] hover:border-[var(--rule-strong)] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition overflow-hidden cursor-pointer flex flex-col focus:outline-none focus:ring-2 focus:ring-[var(--ink)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#18181B]">
                  {coverImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={coverImage}
                      alt={displayTitle}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-[var(--paper-subtle)] flex items-center justify-center text-xs text-[var(--ink-muted)]">
                      {catLabel}
                    </div>
                  )}

                  {itemImages.length > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 bg-black/75 text-white font-ledger text-[11px] px-2.5 py-0.5 rounded-full">
                      {itemImages.length} รูป
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--ink-faint)]">
                      {catLabel}
                    </p>
                    <h3 className="font-semibold text-[var(--ink)] text-sm sm:text-base line-clamp-2 leading-snug">
                      {displayTitle}
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition pt-1">
                    <span>เปิดดูภาพตัวอย่าง</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Clean Lightbox Viewer */}
      {selectedPortfolio && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6 animate-fade-in"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={formatPortfolioTitle(selectedPortfolio.title)}
        >
          <div
            className="bg-[var(--sheet)] rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col lg:flex-row overflow-hidden shadow-2xl animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Image Stage with Dedicated Non-Overlapping Top Bar + Filmstrip */}
            <div className="flex-1 bg-[#141416] flex flex-col min-h-[46vh] lg:min-h-[74vh] relative select-none">
              {/* Dedicated Top Toolbar (Never Overlaps Document Numbers When Zoomed) */}
              <div className="bg-[#1C1C1F] border-b border-white/10 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  {activeImages.length > 1 && (
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="ภาพก่อนหน้า"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer text-lg"
                    >
                      &lsaquo;
                    </button>
                  )}
                  <span className="bg-white/10 text-white font-ledger text-xs font-medium px-3 py-1.5 rounded-full">
                    ภาพที่ {currentImageIndex + 1} / {Math.max(1, activeImages.length)}
                  </span>
                  {activeImages.length > 1 && (
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="ภาพถัดไป"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer text-lg"
                    >
                      &rsaquo;
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeImages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsZoomed((z) => !z)}
                      className="h-10 px-4 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-medium transition cursor-pointer"
                    >
                      {isZoomed ? "ย่อภาพกลับ" : "ซูมขยาย"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeLightbox}
                    aria-label="ปิดหน้าต่าง"
                    className="lg:hidden h-10 px-3.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <CloseIcon className="w-4 h-4" />
                    <span>ปิด</span>
                  </button>
                </div>
              </div>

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
                      alt={`${formatPortfolioTitle(selectedPortfolio.title)} — ภาพที่ ${currentImageIndex + 1}`}
                      onClick={() => setIsZoomed((z) => !z)}
                      className={`transition-all duration-300 rounded-md ${
                        isZoomed
                          ? "w-[165%] max-w-none cursor-zoom-out"
                          : "max-h-[54vh] lg:max-h-[66vh] max-w-full object-contain cursor-zoom-in"
                      }`}
                    />

                    {activeImages.length > 1 && !isZoomed && (
                      <>
                        <button
                          type="button"
                          onClick={prevImage}
                          aria-label="ภาพก่อนหน้า"
                          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/75 hover:bg-black text-white items-center justify-center border border-white/20 transition cursor-pointer text-xl"
                        >
                          &lsaquo;
                        </button>
                        <button
                          type="button"
                          onClick={nextImage}
                          aria-label="ภาพถัดไป"
                          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/75 hover:bg-black text-white items-center justify-center border border-white/20 transition cursor-pointer text-xl"
                        >
                          &rsaquo;
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-white/60">ผลงานนี้ไม่มีภาพตัวอย่าง</p>
                )}
              </div>

              {/* Thumbnail Strip */}
              {activeImages.length > 1 && (
                <div className="bg-[#1C1C1F] border-t border-white/10 px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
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
                        aria-label={`ดูภาพที่ ${idx + 1}`}
                        className={`relative w-14 h-10 rounded-md overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                          isCurrent
                            ? "border-white opacity-100"
                            : "border-transparent opacity-55 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`ตัวอย่างที่ ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                  <span className="text-[11px] text-white/50 whitespace-nowrap pl-1 pr-2 shrink-0">
                    เลื่อนดูเพิ่มเติม &rarr;
                  </span>
                </div>
              )}
            </div>

            {/* Right: Clean Detail Sidebar */}
            <div className="w-full lg:w-96 bg-[var(--sheet)] text-[var(--ink)] flex flex-col max-h-[38vh] lg:max-h-full border-t lg:border-t-0 lg:border-l border-[var(--rule)]">
              <div className="p-5 border-b border-[var(--rule)] flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--ink-faint)]">
                    {getItemCategoryLabel(selectedPortfolio)}
                  </p>
                  <h2 className="text-lg font-bold text-[var(--ink)] leading-snug">
                    {formatPortfolioTitle(selectedPortfolio.title)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="ปิดหน้าต่าง"
                  className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--rule)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] shrink-0 transition cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                {selectedPortfolio.description ? (
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed whitespace-pre-wrap">
                    {selectedPortfolio.description}
                  </p>
                ) : (
                  <p className="text-sm text-[var(--ink-muted)]">
                    ตัวอย่างผลงานจริงในหมวด {getItemCategoryLabel(selectedPortfolio)}
                  </p>
                )}

                <div className="bg-[var(--paper)] rounded-xl p-4 text-xs text-[var(--ink-muted)] leading-relaxed">
                  ต้องการงานรูปแบบนี้หรือหัวข้อใกล้เคียง? กดปุ่มด้านล่างเพื่อส่งชื่อตัวอย่างนี้เป็นอ้างอิงให้ทีมงานประเมินราคาฟรีได้เลยครับ
                </div>
              </div>

              <div className="p-4 sm:p-5 border-t border-[var(--rule)]">
                <Link
                  href={`/contact?category=${encodeURIComponent(
                    getItemCategoryLabel(selectedPortfolio)
                  )}&ref=${encodeURIComponent(
                    formatPortfolioTitle(selectedPortfolio.title)
                  )}`}
                  className="flex items-center justify-center gap-2 w-full bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold py-3 px-4 rounded-lg text-sm transition"
                >
                  <LineIcon className="w-4 h-4" />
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
