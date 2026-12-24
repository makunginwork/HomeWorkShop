"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { OrderStatus } from "@/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  CheckIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  LineIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

type OrderItem = {
  id: string;
  orderCode?: string | null;
  title: string;
  totalPrice: number;
  status: OrderStatus;
  dueDate?: string | null;
  startDate: string;
  updatedAt: string;
  fileLink?: string | null;
  customer?: {
    displayName: string;
  };
};

function StatusBadge({ status }: { status: OrderStatus }) {
  switch (status) {
    case "PENDING_DEPOSIT":
      return (
        <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
          รอมัดจำ / ยืนยันคิว
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 shrink-0">
          กำลังดำเนินการ
        </span>
      );
    case "DELIVERED":
      return (
        <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
          ส่งมอบงานเรียบร้อย
        </span>
      );
    default:
      return null;
  }
}

function ProgressTracker({ status }: { status: OrderStatus }) {
  const steps = [
    { key: "PENDING_DEPOSIT", num: "1", label: "ยืนยันคิว" },
    { key: "IN_PROGRESS", num: "2", label: "กำลังจัดทำ" },
    { key: "DELIVERED", num: "3", label: "ส่งมอบไฟล์" },
  ];

  const currentIdx =
    status === "DELIVERED" ? 2 : status === "IN_PROGRESS" ? 1 : 0;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-4 right-4 top-3.5 h-0.5 bg-[var(--rule)]" />
        <div
          className="absolute left-4 top-3.5 h-0.5 bg-[var(--ink)] transition-all duration-500"
          style={{
            width: `calc(${(currentIdx / 2) * 100}% - ${
              currentIdx === 2 ? "32px" : "0px"
            })`,
          }}
        />

        {steps.map((s, idx) => {
          const isDone = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div
              key={s.key}
              className="flex flex-col items-center relative z-10"
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-ledger text-xs font-semibold border transition ${
                  isDone
                    ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                    : "bg-[var(--sheet)] text-[var(--ink-faint)] border-[var(--rule-strong)]"
                }`}
              >
                {isDone && !isCurrent ? (
                  <CheckIcon className="w-3.5 h-3.5" />
                ) : (
                  s.num
                )}
              </div>
              <span
                className={`text-xs mt-2 whitespace-nowrap ${
                  isCurrent
                    ? "text-[var(--ink)] font-semibold"
                    : isDone
                    ? "text-[var(--ink-muted)] font-medium"
                    : "text-[var(--ink-faint)]"
                }`}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getDueCountdown(
  dueDate: string | null | undefined,
  status: OrderStatus
) {
  if (!dueDate || status === "DELIVERED") return null;
  const due = new Date(dueDate);
  const now = new Date();
  const diffDays = Math.ceil(
    (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays > 1)
    return {
      text: `เหลืออีก ${diffDays} วัน`,
      style: "bg-[var(--paper-subtle)] text-[var(--ink-muted)]",
    };
  if (diffDays === 1)
    return {
      text: "ครบกำหนดพรุ่งนี้",
      style: "bg-amber-50 text-amber-800",
    };
  if (diffDays === 0)
    return {
      text: "ครบกำหนดวันนี้",
      style: "bg-amber-50 text-amber-800",
    };
  return {
    text: `เลยกำหนด ${Math.abs(diffDays)} วัน`,
    style: "bg-red-50 text-red-700",
  };
}

function ClientOrderTrackerInner() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialCode);
  const [isLoading, setIsLoading] = useState(Boolean(initialCode.trim()));
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const performLookup = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/client/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data?.error || "เกิดข้อผิดพลาดในการค้นหา");
        setOrders([]);
        return;
      }

      if (!Array.isArray(data) || data.length === 0) {
        setErrorMessage(
          "ไม่พบข้อมูลออเดอร์ที่ตรงกับคำค้นหา กรุณาตรวจสอบรหัสงาน (เช่น HW-2401) หรือเบอร์โทรศัพท์"
        );
        setOrders([]);
      } else {
        setOrders(data);
      }
      setHasSearched(true);
    } catch {
      setErrorMessage("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const trimmed = initialCode.trim();
    if (!trimmed) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/client/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: trimmed }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setErrorMessage(data?.error || "เกิดข้อผิดพลาดในการค้นหา");
          setOrders([]);
        } else if (!Array.isArray(data) || data.length === 0) {
          setErrorMessage(
            "ไม่พบข้อมูลออเดอร์ที่ตรงกับคำค้นหา กรุณาตรวจสอบรหัสงาน (เช่น HW-2401) หรือเบอร์โทรศัพท์"
          );
          setOrders([]);
        } else {
          setOrders(data);
        }
        setHasSearched(true);
      } catch {
        if (!cancelled) {
          setErrorMessage(
            "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง"
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialCode]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLookup(searchQuery);
  };

  const handleReset = () => {
    setOrders([]);
    setSearchQuery("");
    setHasSearched(false);
    setErrorMessage("");
  };

  const copyOrderCode = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignored
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 w-full">
      {/* Clean Lookup Card */}
      <div className="bg-[var(--sheet)] p-6 sm:p-8 rounded-2xl border border-[var(--rule)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-6">
        <div className="space-y-1.5 text-center">
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            เช็คสถานะงาน &amp; ดาวน์โหลดไฟล์
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            กรอกรหัสงานที่ได้รับทาง LINE (เช่น HW-2401) หรือเบอร์โทรศัพท์ของคุณ
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-[var(--ink-faint)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="กรอกรหัสงาน เช่น HW-2401 หรือเบอร์โทร"
              className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg pl-10 pr-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition font-ledger"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[var(--ink)] hover:bg-black text-white font-semibold py-3 rounded-lg text-sm transition disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? "กำลังค้นหาข้อมูลออเดอร์ (รอสักครู่)..." : "ตรวจสอบสถานะงาน"}
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 text-xs text-[var(--ink-faint)]">
          <ShieldCheckIcon className="w-3.5 h-3.5 shrink-0" />
          <span>แสดงผลเฉพาะเจ้าของรหัสงานหรือเบอร์โทรศัพท์เท่านั้น</span>
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-xs sm:text-sm animate-fade-in">
          {errorMessage}
        </div>
      )}

      {/* Results */}
      {orders.length > 0 && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold text-[var(--ink-muted)]">
              พบรายการงานทั้งหมด {orders.length} รายการ
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[var(--ink)] hover:underline underline-offset-4 cursor-pointer"
            >
              ค้นหารายการอื่น
            </button>
          </div>

          {orders.map((order) => {
            const countdown = getDueCountdown(order.dueDate, order.status);
            return (
              <article
                key={order.id}
                className="bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {order.orderCode && (
                        <button
                          type="button"
                          onClick={() =>
                            copyOrderCode(order.orderCode!, order.id)
                          }
                          title="คลิกเพื่อคัดลอกรหัสงาน"
                          className="inline-flex items-center gap-1.5 font-ledger text-xs font-semibold bg-[var(--paper-subtle)] hover:bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)] px-2.5 py-1 rounded-md transition cursor-pointer"
                        >
                          <span>{order.orderCode}</span>
                          {copiedId === order.id ? (
                            <CheckIcon className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <CopyIcon className="w-3 h-3 text-[var(--ink-faint)]" />
                          )}
                        </button>
                      )}
                      {countdown && (
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${countdown.style}`}
                        >
                          {countdown.text}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[var(--ink)] leading-snug">
                      {order.title}
                    </h3>
                    {order.customer?.displayName && (
                      <p className="text-xs text-[var(--ink-muted)]">
                        ผู้สั่งงาน:{" "}
                        <span className="font-semibold text-[var(--ink)]">
                          {order.customer.displayName}
                        </span>
                      </p>
                    )}
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <ProgressTracker status={order.status} />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[var(--paper)] rounded-xl p-4 text-xs">
                  <div>
                    <span className="text-[var(--ink-faint)] block mb-0.5">
                      ค่าบริการ
                    </span>
                    <span className="font-ledger font-semibold text-[var(--ink)] text-sm">
                      ฿{Number(order.totalPrice).toLocaleString("th-TH")}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--ink-faint)] block mb-0.5">
                      กำหนดส่ง
                    </span>
                    <span className="font-ledger font-medium text-[var(--ink)]">
                      {order.dueDate
                        ? new Date(order.dueDate).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "ตามตกลงในแชท"}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[var(--ink-faint)] block mb-0.5">
                      อัปเดตล่าสุด
                    </span>
                    <span className="font-ledger font-medium text-[var(--ink-muted)] inline-flex items-center gap-1">
                      <ClockIcon className="w-3.5 h-3.5 text-[var(--ink-faint)] shrink-0" />
                      {new Date(order.updatedAt).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {order.status === "DELIVERED" && order.fileLink ? (
                  <a
                    href={order.fileLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold py-3 px-5 rounded-lg text-sm transition"
                  >
                    <span>ดาวน์โหลดไฟล์งานฉบับสมบูรณ์</span>
                    <ExternalLinkIcon className="w-4 h-4" />
                  </a>
                ) : (
                  <div className="bg-[var(--paper)] text-[var(--ink-muted)] rounded-xl p-3.5 text-xs text-center leading-relaxed">
                    {order.status === "DELIVERED"
                      ? "งานส่งมอบแล้ว — หากไม่พบลิงก์ไฟล์สามารถทักสอบถามแอดมินทาง LINE ได้เลยครับ"
                      : "ลิงก์ดาวน์โหลดไฟล์งานจะปลดล็อกอัตโนมัติเมื่องานอยู่ในสถานะ 'ส่งมอบงานเรียบร้อย'"}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {hasSearched && orders.length === 0 && (
        <div className="text-center pt-1">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition"
          >
            <LineIcon className="w-4 h-4" />
            <span>สอบถามรหัสงานกับแอดมินทาง LINE</span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function ClientPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 flex flex-col justify-center">
        <Suspense
          fallback={
            <div className="max-w-xl mx-auto w-full bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] p-10 h-72" />
          }
        >
          <ClientOrderTrackerInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
