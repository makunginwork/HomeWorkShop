"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { PortfolioItem, PortfolioImage } from "@/types";
import {
  ArrowRightIcon,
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
};

export default function PortfolioGallery({
  portfolios,
  categoryName,
  categoryIcon,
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
      <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 max-w-lg mx-auto p-8 shadow-xs space-y-4">
        <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center text-3xl mx-auto">
          {categoryIcon || "📂"}
        </div>
        <div className="space-y-1.5">
          <p className="text-slate-900 font-bold text-lg">
            ยังไม่มีตัวอย่างงานในหมวด {categoryName}
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            แอดมินกำลังทยอยอัปเดตตัวอย่างงานจริงในหมวดนี้ครับ คุณสามารถทัก LINE ส่งโจทย์เพื่อปรึกษาและขอดูแนวทางงานได้เลย
          </p>
        </div>
        <div className="pt-2">
          <Link
            href={`/contact?category=${encodeURIComponent(categoryName)}`}
            className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold px-6 py-3 rounded-xl text-sm transition shadow-sm"
          >
            <LineIcon className="w-4 h-4" />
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            แสดง{" "}
            <span className="font-bold text-slate-900">
              {filteredPortfolios.length}
            </span>{" "}
            จาก {portfolios.length} ผลงานในหมวด {categoryName}
          </p>
          <div className="relative w-full sm:w-80">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่องานหรือคำสำคัญ..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition shadow-xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Portfolio Grid Cards */}
      {filteredPortfolios.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-slate-200/80">
          <p className="text-sm font-semibold text-slate-800">
            ไม่พบผลงานที่ตรงกับ &ldquo;{searchTerm}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="mt-3 text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
          >
            ล้างคำค้นหา
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPortfolios.map((item) => {
            const itemImages = getImages(item);
            const coverImage = itemImages[0] || null;
            const hasMultipleImages = itemImages.length > 1;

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
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition duration-300 overflow-hidden cursor-pointer flex flex-col focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                  {coverImage ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center gap-2">
                      <span className="text-5xl">{categoryIcon || "📁"}</span>
                      <span className="text-xs text-blue-700 font-medium">
                        {categoryName}
                      </span>
                    </div>
                  )}

                  {hasMultipleImages && (
                    <span className="absolute top-3 right-3 bg-slate-950/75 backdrop-blur-md text-white text-[11px] px-2.5 py-1 rounded-full font-semibold border border-white/15">
                      {itemImages.length} รูป
                    </span>
                  )}

                  <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition duration-200">
                    <span className="bg-white/95 text-slate-900 text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm">
                      คลิกเพื่อดูภาพเต็ม
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-blue-600 transition line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {hasMultipleImages
                        ? `${itemImages.length} ภาพตัวอย่าง`
                        : "1 ภาพตัวอย่าง"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-blue-600 font-semibold">
                      <span>เปิดดู</span>
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Premium Lightbox Modal */}
      {selectedPortfolio && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 animate-fade-in"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={selectedPortfolio.title}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl max-w-6xl w-full max-h-[94vh] flex flex-col lg:flex-row overflow-hidden shadow-2xl animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Image Stage + Filmstrip */}
            <div className="flex-1 bg-slate-950 flex flex-col min-h-[42vh] lg:min-h-[72vh] relative select-none">
              <div
                className="flex-1 flex items-center justify-center relative overflow-auto p-3 sm:p-5"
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
                      className={`transition-all duration-300 rounded-lg ${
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
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center border border-white/15 shadow-lg transition cursor-pointer"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={nextImage}
                          aria-label="ภาพถัดไป"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center border border-white/15 shadow-lg transition cursor-pointer"
                        >
                          ›
                        </button>
                      </>
                    )}

                    {/* Top Controls */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                      <span className="bg-slate-900/80 text-white text-xs font-mono px-3 py-1 rounded-full border border-white/15 pointer-events-auto">
                        {currentImageIndex + 1} / {activeImages.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsZoomed((z) => !z)}
                        className="bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-medium px-3 py-1 rounded-full border border-white/15 transition pointer-events-auto cursor-pointer"
                      >
                        {isZoomed ? "ย่อภาพ (100%)" : "ซูมขยาย"}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-slate-400 p-10 space-y-2">
                    <span className="text-5xl block">{categoryIcon || "📁"}</span>
                    <p className="text-sm">ผลงานนี้ไม่มีภาพตัวอย่าง</p>
                  </div>
                )}
              </div>

              {/* Thumbnail Filmstrip */}
              {activeImages.length > 1 && (
                <div className="bg-slate-900/90 border-t border-white/10 px-4 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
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
                        className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                          isCurrent
                            ? "border-blue-500 ring-2 ring-blue-500/40 opacity-100"
                            : "border-transparent opacity-60 hover:opacity-100"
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

            {/* Right: Details Panel */}
            <div className="w-full lg:w-96 bg-white flex flex-col max-h-[42vh] lg:max-h-full border-t lg:border-t-0 lg:border-l border-slate-200">
              <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded-full">
                    <span>{categoryIcon || "📁"}</span>
                    <span>{categoryName}</span>
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {selectedPortfolio.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="ปิดหน้าต่าง"
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                {selectedPortfolio.description ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      รายละเอียดผลงาน
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedPortfolio.description}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    ตัวอย่างผลงานจริงในหมวด {categoryName}
                  </p>
                )}

                <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4 text-xs text-slate-600 space-y-1.5">
                  <p className="font-semibold text-slate-800">
                    อยากได้งานสไตล์นี้หรือหัวข้อใกล้เคียง?
                  </p>
                  <p className="leading-relaxed">
                    กดปุ่มด้านล่างเพื่อส่งชื่อผลงานนี้เป็นตัวอย่างอ้างอิงให้แอดมินประเมินราคาฟรีได้เลยครับ
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 space-y-2">
                <Link
                  href={`/contact?category=${encodeURIComponent(categoryName)}&ref=${encodeURIComponent(selectedPortfolio.title)}`}
                  className="flex items-center justify-center gap-2 w-full bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold py-3 px-4 rounded-xl text-sm transition shadow-sm"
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
