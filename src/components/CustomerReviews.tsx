"use client";

import React, { useState, useEffect } from "react";
import { Review } from "@/types";
import { CheckIcon, CloseIcon, StarIcon } from "@/components/Icons";

type Props = {
  initialReviews?: Review[];
};

export default function CustomerReviews({ initialReviews }: Props) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews ?? []);
  const [isLoading, setIsLoading] = useState(initialReviews === undefined);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");
  const [lineUid, setLineUid] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchReviews = async () => {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error("Failed to load reviews:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialReviews !== undefined) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/reviews");
        if (res.ok && !cancelled) {
          const data = await res.json();
          setReviews(data);
        }
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!authorName.trim()) {
      setFormError("กรุณากรอกชื่อของคุณ");
      return;
    }

    if (comment.trim().length < 3) {
      setFormError("กรุณากรอกข้อความรีวิวอย่างน้อย 3 ตัวอักษร");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          rating,
          comment: comment.trim(),
          lineUid: lineUid.trim() || undefined,
          website,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setFormError(data.error || "ไม่สามารถส่งรีวิวได้");
        return;
      }

      setSubmitSuccess(true);
      setComment("");
      setAuthorName("");
      setLineUid("");
      setWebsite("");
      setRating(5);
      await fetchReviews();

      setTimeout(() => {
        setSubmitSuccess(false);
        setShowForm(false);
      }, 3000);
    } catch {
      setFormError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่");
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
        ).toFixed(1)
      : "5.0";

  return (
    <div className="space-y-8">
      {/* Header & Rating Summary Ledger */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[var(--sheet)] p-6 sm:p-8 rounded-[3px] border border-[var(--rule-strong)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex items-baseline gap-2 sm:pr-6 sm:border-r sm:border-[var(--rule)] shrink-0">
            <span className="font-ledger text-4xl sm:text-5xl font-semibold text-[var(--ink)] leading-none">
              {averageRating}
            </span>
            <span className="font-ledger text-xs text-[var(--ink-faint)]">
              / 5.0
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-[#9A6B21]">
              {[1, 2, 3, 4, 5].map((i) => (
                <StarIcon
                  key={i}
                  className="w-4 h-4"
                  filled={i <= Math.round(Number(averageRating))}
                />
              ))}
            </div>
            <p className="text-sm sm:text-base font-semibold text-[var(--ink)]">
              คะแนนความพึงพอใจเฉลี่ยจากผู้ใช้งานจริง
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              บันทึกทั้งหมด{" "}
              <span className="font-ledger font-medium text-[var(--ink)]">
                {reviews.length}
              </span>{" "}
              รายการ · เปิดให้เขียนรีวิวตรงไปตรงมา
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-medium px-5 py-3 rounded-[3px] text-xs sm:text-sm transition shrink-0 self-start md:self-auto cursor-pointer"
        >
          {showForm ? "ปิดแบบฟอร์มรีวิว" : "เขียนรีวิว / ให้คะแนน"}
        </button>
      </div>

      {/* Review Form Slip */}
      {showForm && (
        <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] p-6 sm:p-8 animate-scale-up">
          <div className="flex items-start justify-between border-b border-[var(--rule)] pb-4 mb-6">
            <div>
              <p className="font-ledger text-[11px] tracking-[0.12em] text-[var(--accent)]">
                REVIEW SLIP
              </p>
              <h3 className="font-editorial text-xl font-bold text-[var(--ink)] mt-1">
                บันทึกความเห็นหลังใช้บริการ
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                ความคิดเห็นของคุณช่วยให้เราพัฒนาคุณภาพงานให้ดียิ่งขึ้น
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="ปิดฟอร์ม"
              className="text-[var(--ink-faint)] hover:text-[var(--ink)] w-9 h-9 rounded-[3px] border border-transparent hover:border-[var(--rule)] flex items-center justify-center transition cursor-pointer"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {submitSuccess ? (
            <div className="bg-[var(--paper-subtle)] border border-[var(--rule-strong)] p-6 rounded-[3px] flex items-start gap-3">
              <span className="w-6 h-6 rounded-[2px] bg-[var(--ink)] text-[var(--paper)] flex items-center justify-center shrink-0 mt-0.5">
                <CheckIcon className="w-3.5 h-3.5" />
              </span>
              <div className="space-y-1">
                <h4 className="font-semibold text-sm text-[var(--ink)]">
                  บันทึกความคิดเห็นเรียบร้อยแล้ว
                </h4>
                <p className="text-xs text-[var(--ink-muted)]">
                  ขอบคุณสำหรับรีวิวของคุณ ข้อความถูกแสดงผลบนหน้าเว็บไซต์เรียบร้อยแล้ว
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {/* Star Rating Picker */}
              <div>
                <label className="block text-xs font-medium text-[var(--ink)] mb-2">
                  คะแนนความพึงพอใจ *
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`ให้ ${star} ดาว`}
                      className="p-1 transition focus:outline-none cursor-pointer"
                    >
                      <StarIcon
                        className={`w-6 h-6 ${
                          (hoverRating || rating) >= star
                            ? "text-[#9A6B21]"
                            : "text-[var(--rule-strong)]"
                        }`}
                        filled={(hoverRating || rating) >= star}
                      />
                    </button>
                  ))}
                  <span className="font-ledger text-xs font-medium text-[var(--ink-muted)] ml-2">
                    {rating}.0 / 5.0
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                    ชื่อที่ใช้แสดง (นามแฝงได้) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="เช่น น้องมิ้นท์, คุณเอก, นักศึกษาบัญชี"
                    className="w-full bg-[var(--paper)] border border-[var(--rule-strong)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                    ชื่อ LINE / รหัสอ้างอิง (ไม่แสดงบนหน้าเว็บ)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={lineUid}
                    onChange={(e) => setLineUid(e.target.value)}
                    placeholder="ไม่บังคับ — เก็บเป็นความลับเฉพาะแอดมิน"
                    className="w-full bg-[var(--paper)] border border-[var(--rule-strong)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                  ความคิดเห็น / ประสบการณ์การใช้บริการ *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="บอกเล่าความประทับใจ เช่น งานละเอียดตรงบรีฟ ส่งตรงเวลา อธิบายเข้าใจง่าย..."
                  className="w-full bg-[var(--paper)] border border-[var(--rule-strong)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition resize-none"
                />
              </div>

              {formError && (
                <div className="bg-[#B83A2D]/8 border border-[#B83A2D]/40 text-[var(--accent)] text-xs rounded-[3px] p-3">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 rounded-[3px] text-xs sm:text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent hover:border-[var(--rule)] transition cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[var(--ink)] hover:bg-[#2a2a28] disabled:opacity-60 text-[var(--paper)] font-medium px-6 py-2.5 rounded-[3px] text-xs sm:text-sm transition cursor-pointer"
                >
                  {isSubmitting ? "กำลังบันทึก..." : "บันทึกรีวิว"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Editorial Quote Slips */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] p-6 space-y-4 opacity-70"
            >
              <div className="h-3 w-24 bg-[var(--paper-subtle)]" />
              <div className="space-y-2">
                <div className="h-3 w-full bg-[var(--paper-subtle)]" />
                <div className="h-3 w-4/5 bg-[var(--paper-subtle)]" />
              </div>
              <div className="h-3 w-32 bg-[var(--paper-subtle)]" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] p-10 text-center space-y-2">
          <p className="font-semibold text-[var(--ink)]">ยังไม่มีรีวิวในขณะนี้</p>
          <p className="text-xs text-[var(--ink-muted)]">
            มาเป็นคนแรกที่แบ่งปันประสบการณ์การใช้บริการให้เราได้ครับ
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev, idx) => {
            const initial = rev.authorName.trim().charAt(0).toUpperCase() || "U";
            const slipNumber = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={rev.id}
                className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] hover:border-[var(--rule-strong)] p-6 transition flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--rule)]">
                    <div className="flex items-center gap-0.5 text-[#9A6B21]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <StarIcon
                          key={s}
                          className="w-3.5 h-3.5"
                          filled={s <= rev.rating}
                        />
                      ))}
                    </div>
                    <time className="font-ledger text-[11px] text-[var(--ink-faint)]">
                      {new Date(rev.createdAt).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                        year: "2-digit",
                      })}
                    </time>
                  </div>

                  <p className="text-sm text-[var(--ink)] leading-[1.85] whitespace-pre-line">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--rule)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-[2px] bg-[var(--paper)] border border-[var(--rule-strong)] text-[var(--ink)] font-ledger font-semibold text-xs flex items-center justify-center shrink-0">
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)] truncate">
                        {rev.authorName}
                      </p>
                      <p className="text-[11px] text-[var(--ink-faint)]">
                        ลูกค้าผู้ใช้บริการจริง
                      </p>
                    </div>
                  </div>
                  <span className="font-ledger text-[10px] text-[var(--ink-faint)] shrink-0">
                    #{slipNumber}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
