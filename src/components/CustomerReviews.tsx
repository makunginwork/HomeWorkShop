"use client";

import React, { useState, useEffect } from "react";
import { Review } from "@/types";
import { formatReviewDisplay } from "@/lib/brand";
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
    <div className="space-y-6">
      {/* Clean Rating Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--sheet)] p-5 sm:p-6 rounded-xl border border-[var(--rule)]">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-1">
            <span className="font-ledger text-3xl sm:text-4xl font-bold text-[var(--ink)]">
              {averageRating}
            </span>
            <span className="font-ledger text-xs text-[var(--ink-faint)]">
              / 5.0
            </span>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-0.5 text-amber-500">
              {[1, 2, 3, 4, 5].map((i) => (
                <StarIcon
                  key={i}
                  className="w-4 h-4"
                  filled={i <= Math.round(Number(averageRating))}
                />
              ))}
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              จากทั้งหมด{" "}
              <span className="font-ledger font-semibold text-[var(--ink)]">
                {reviews.length}
              </span>{" "}
              รีวิวลูกค้าจริง
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] border border-[var(--rule-strong)] font-medium px-4 py-2.5 rounded-lg text-xs sm:text-sm transition self-start sm:self-auto cursor-pointer"
        >
          {showForm ? "ปิดฟอร์มรีวิว" : "เขียนรีวิวของคุณ"}
        </button>
      </div>

      {/* Review Form */}
      {showForm && (
        <div className="bg-[var(--sheet)] rounded-xl border border-[var(--rule)] p-6 animate-scale-up">
          <div className="flex items-start justify-between pb-4 mb-5 border-b border-[var(--rule)]">
            <div>
              <h3 className="text-lg font-bold text-[var(--ink)]">
                แบ่งปันประสบการณ์หลังใช้บริการ
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                ความคิดเห็นของคุณช่วยให้เราพัฒนาคุณภาพงานให้ดียิ่งขึ้น
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="ปิดฟอร์ม"
              className="text-[var(--ink-faint)] hover:text-[var(--ink)] w-8 h-8 rounded-lg hover:bg-[var(--paper-subtle)] flex items-center justify-center transition cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>

          {submitSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-xl flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <CheckIcon className="w-3.5 h-3.5" />
              </span>
              <div className="space-y-0.5">
                <h4 className="font-semibold text-sm text-emerald-900">
                  บันทึกรีวิวเรียบร้อยแล้ว
                </h4>
                <p className="text-xs text-emerald-700">
                  ขอบคุณสำหรับความคิดเห็นของคุณครับ
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div>
                <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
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
                            ? "text-amber-500"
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
                    placeholder="เช่น คุณมิ้นท์, คุณเอก, ฝ่ายการเงิน"
                    className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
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
                    placeholder="ไม่บังคับ — เก็บเป็นความลับ"
                    className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                  ความคิดเห็น *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="บอกเล่าประสบการณ์ เช่น งานละเอียดตรงบรีฟ ส่งตรงเวลา อธิบายเข้าใจง่าย..."
                  className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition resize-none"
                />
              </div>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[var(--ink)] hover:bg-black disabled:opacity-60 text-white font-medium px-5 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer"
                >
                  {isSubmitting ? "กำลังบันทึก..." : "ส่งรีวิว"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Clean Review Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-[var(--sheet)] rounded-xl border border-[var(--rule)] p-6 space-y-4 opacity-70"
            >
              <div className="h-3 w-20 bg-[var(--paper-subtle)] rounded" />
              <div className="space-y-2">
                <div className="h-3 w-full bg-[var(--paper-subtle)] rounded" />
                <div className="h-3 w-4/5 bg-[var(--paper-subtle)] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-[var(--sheet)] rounded-xl border border-[var(--rule)] p-10 text-center space-y-1.5">
          <p className="font-semibold text-[var(--ink)]">ยังไม่มีรีวิวในขณะนี้</p>
          <p className="text-xs text-[var(--ink-muted)]">
            มาเป็นคนแรกที่แบ่งปันประสบการณ์การใช้บริการได้ครับ
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev) => {
            const display = formatReviewDisplay(rev.authorName, rev.comment);
            return (
              <article
                key={rev.id}
                className="bg-[var(--sheet)] rounded-xl border border-[var(--rule)] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-500">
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

                  <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line">
                    &ldquo;{display.comment}&rdquo;
                  </p>
                </div>

                <p className="text-xs font-semibold text-[var(--ink-muted)] pt-3 border-t border-[var(--rule)] truncate">
                  {display.authorName}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
