"use client";

import React, { useState, useEffect } from "react";
import { Review } from "@/types";
import { CloseIcon, StarIcon } from "@/components/Icons";

type Props = {
  initialReviews?: Review[];
};

const AVATAR_GRADIENTS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
];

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
      {/* Header & Rating Summary */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex flex-col items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
            <span className="text-3xl font-extrabold leading-none font-mono">
              {averageRating}
            </span>
            <span className="text-[10px] text-blue-100 mt-1">จาก 5.0</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-center sm:justify-start gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((i) => (
                <StarIcon
                  key={i}
                  className="w-5 h-5"
                  filled={i <= Math.round(Number(averageRating))}
                />
              ))}
            </div>
            <p className="text-base font-bold text-slate-900">
              ความพึงพอใจจากลูกค้าที่ใช้บริการจริง
            </p>
            <p className="text-xs text-slate-500">
              รวบรวมจาก {reviews.length} รีวิว · เปิดให้เขียนรีวิวตรงไปตรงมา
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl text-sm transition shadow-sm hover:shadow flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <span>{showForm ? "ปิดแบบฟอร์มรีวิว" : "✍️ เขียนรีวิว / ให้คะแนน"}</span>
        </button>
      </div>

      {/* Review Form */}
      {showForm && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-lg animate-scale-up">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                เขียนรีวิวความประทับใจ
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ความคิดเห็นของคุณช่วยให้เราพัฒนาคุณภาพงานให้ดียิ่งขึ้น
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="ปิดฟอร์ม"
              className="text-slate-400 hover:text-slate-700 w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center transition"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {submitSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center space-y-2">
              <p className="text-3xl">🎉</p>
              <h4 className="font-bold text-base">ขอบคุณสำหรับรีวิวของคุณ!</h4>
              <p className="text-xs text-emerald-700">
                รีวิวของคุณถูกบันทึกและแสดงผลบนเว็บไซต์เรียบร้อยแล้ว
              </p>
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

              {/* Star Rating Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  ให้คะแนนความพึงพอใจ *
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`ให้ ${star} ดาว`}
                      className="p-1 transition transform hover:scale-110 focus:outline-none cursor-pointer"
                    >
                      <StarIcon
                        className={`w-7 h-7 ${
                          (hoverRating || rating) >= star
                            ? "text-amber-400"
                            : "text-slate-200"
                        }`}
                        filled={(hoverRating || rating) >= star}
                      />
                    </button>
                  ))}
                  <span className="text-sm font-semibold text-slate-700 ml-2">
                    {rating} / 5 ดาว
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    ชื่อที่ใช้แสดง (นามแฝงได้) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="เช่น น้องมิ้นท์, คุณเอก, นักศึกษาบัญชี"
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    ชื่อ LINE / รหัสอ้างอิง (ไม่แสดงบนหน้าเว็บ)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={lineUid}
                    onChange={(e) => setLineUid(e.target.value)}
                    placeholder="ไม่บังคับ — เก็บเป็นความลับเฉพาะแอดมิน"
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ความคิดเห็น / ประสบการณ์การใช้บริการ *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="บอกเล่าความประทับใจ เช่น งานละเอียดตรงบรีฟ ส่งไว อธิบายเข้าใจง่าย..."
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none transition resize-none"
                />
              </div>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl p-3">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-sm cursor-pointer"
                >
                  {isSubmitting ? "กำลังบันทึก..." : "ส่งรีวิว"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Review Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 animate-pulse"
            >
              <div className="h-4 w-24 bg-slate-200 rounded" />
              <div className="space-y-2">
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-4/5 bg-slate-100 rounded" />
              </div>
              <div className="h-8 w-32 bg-slate-100 rounded-full" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2">
          <p className="font-semibold text-slate-800">ยังไม่มีรีวิวในขณะนี้</p>
          <p className="text-xs text-slate-500">
            มาเป็นคนแรกที่แบ่งปันความประทับใจให้เรากันครับ
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev, idx) => {
            const initial = rev.authorName.trim().charAt(0).toUpperCase() || "U";
            const grad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
            return (
              <article
                key={rev.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md hover:border-blue-200/80 transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <StarIcon
                          key={s}
                          className="w-4 h-4"
                          filled={s <= rev.rating}
                        />
                      ))}
                    </div>
                    <time className="text-[11px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                        year: "2-digit",
                      })}
                    </time>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <div
                    className={`w-9 h-9 rounded-full bg-gradient-to-br ${grad} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {rev.authorName}
                    </p>
                    <p className="text-[11px] text-emerald-600 font-medium">
                      ลูกค้าผู้ใช้บริการจริง
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
