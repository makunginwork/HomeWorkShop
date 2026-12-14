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
  PackageIcon,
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
        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          รอมัดจำ / ยืนยันคิว
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          กำลังดำเนินการ
        </span>
      );
    case "DELIVERED":
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          ส่งมอบงานเรียบร้อย
        </span>
      );
    default:
      return null;
  }
}

function ProgressTracker({ status }: { status: OrderStatus }) {
  const steps = [
    { key: "PENDING_DEPOSIT", label: "ยืนยันคิว" },
    { key: "IN_PROGRESS", label: "กำลังจัดทำ" },
    { key: "DELIVERED", label: "ส่งมอบไฟล์" },
  ];

  const currentIdx =
    status === "DELIVERED" ? 2 : status === "IN_PROGRESS" ? 1 : 0;

  return (
    <div className="py-3">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-4 right-4 top-3.5 h-1 bg-slate-100 rounded-full" />
        <div
          className="absolute left-4 top-3.5 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-500"
          style={{ width: `calc(${(currentIdx / 2) * 100}% - ${currentIdx === 2 ? "32px" : "0px"})` }}
        />

        {steps.map((s, idx) => {
          const isDone = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div key={s.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition shadow-xs ${
                  isCurrent
                    ? "bg-blue-600 text-white ring-4 ring-blue-100"
                    : isDone
                    ? "bg-blue-600 text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {isDone ? <CheckIcon className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-[11px] mt-1.5 font-medium whitespace-nowrap ${
                  isCurrent
                    ? "text-blue-700 font-bold"
                    : isDone
                    ? "text-slate-700"
                    : "text-slate-400"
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

function getDueCountdown(dueDate: string | null | undefined, status: OrderStatus) {
  if (!dueDate || status === "DELIVERED") return null;
  const due = new Date(dueDate);
  const now = new Date();
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays > 1) return { text: `เหลืออีก ${diffDays} วัน`, style: "bg-blue-50 text-blue-700" };
  if (diffDays === 1) return { text: "ครบกำหนดพรุ่งนี้", style: "bg-amber-50 text-amber-700" };
  if (diffDays === 0) return { text: "ครบกำหนดวันนี้", style: "bg-amber-100 text-amber-800" };
  return { text: `เลยกำหนด ${Math.abs(diffDays)} วัน`, style: "bg-red-50 text-red-700" };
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
          "ไม่พบข้อมูลออเดอร์ที่ตรงกับคำค้นหา กรุณาตรวจสอบรหัสงาน (เช่น HW-1234) หรือเบอร์โทรศัพท์"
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
            "ไม่พบข้อมูลออเดอร์ที่ตรงกับคำค้นหา กรุณาตรวจสอบรหัสงาน (เช่น HW-1234) หรือเบอร์โทรศัพท์"
          );
          setOrders([]);
        } else {
          setOrders(data);
        }
        setHasSearched(true);
      } catch {
        if (!cancelled) {
          setErrorMessage("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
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
    <div className="max-w-2xl mx-auto space-y-6 w-full">
      {/* Search Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 text-center space-y-4">
        <div className="w-14 h-14 bg-blue-50 border border-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
          <PackageIcon className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            ติดตามสถานะงานของคุณ
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            ตรวจสอบความคืบหน้า กำหนดส่งมอบ และรับลิงก์ดาวน์โหลดไฟล์งานได้ตลอด 24 ชั่วโมง
          </p>
        </div>

        <form onSubmit={handleSearch} className="pt-2 space-y-3">
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="กรอกรหัสงาน (เช่น HW-2401) หรือ เบอร์โทรศัพท์"
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-center outline-none focus:ring-4 focus:ring-blue-500/15 transition font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3.5 rounded-2xl text-sm transition shadow-sm disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? "กำลังตรวจสอบข้อมูล..." : "ตรวจสอบสถานะงาน"}
          </button>
        </form>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-500" />
          <span>ระบบปกป้องความเป็นส่วนตัว — แสดงเฉพาะเจ้าของรหัสงานหรือเบอร์โทรเท่านั้น</span>
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-center text-xs sm:text-sm animate-fade-in">
          {errorMessage}
        </div>
      )}

      {/* Orders List */}
      {orders.length > 0 && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-800">
              พบข้อมูลออเดอร์ ({orders.length} รายการ)
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              ค้นหาใหม่
            </button>
          </div>

          {orders.map((order) => {
            const countdown = getDueCountdown(order.dueDate, order.status);
            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {order.orderCode && (
                        <button
                          type="button"
                          onClick={() => copyOrderCode(order.orderCode!, order.id)}
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1 rounded-lg transition cursor-pointer"
                        >
                          <span>{order.orderCode}</span>
                          {copiedId === order.id ? (
                            <CheckIcon className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <CopyIcon className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                      )}
                      {countdown && (
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${countdown.style}`}
                        >
                          {countdown.text}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {order.title}
                    </h3>
                    {order.customer?.displayName && (
                      <p className="text-xs text-slate-500">
                        ลูกค้า: <span className="font-semibold text-slate-700">{order.customer.displayName}</span>
                      </p>
                    )}
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                {/* Progress Stepper */}
                <ProgressTracker status={order.status} />

                {/* Meta Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block">ยอดค่าบริการ</span>
                    <span className="font-bold text-slate-900 text-sm font-mono">
                      ฿{Number(order.totalPrice).toLocaleString("th-TH")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">กำหนดส่ง</span>
                    <span className="font-semibold text-slate-800">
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
                    <span className="text-slate-400 block">อัปเดตล่าสุด</span>
                    <span className="font-medium text-slate-700 inline-flex items-center gap-1">
                      <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(order.updatedAt).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {/* File Delivery Box */}
                {order.status === "DELIVERED" && order.fileLink ? (
                  <a
                    href={order.fileLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-5 rounded-2xl text-sm transition shadow-sm"
                  >
                    <span>ดาวน์โหลดไฟล์งานฉบับสมบูรณ์</span>
                    <ExternalLinkIcon className="w-4 h-4" />
                  </a>
                ) : (
                  <div className="bg-blue-50/60 border border-blue-100 text-blue-800 rounded-2xl p-3.5 text-xs text-center">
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

      {/* Helpful Footer CTA when searched with no results or idle */}
      {hasSearched && orders.length === 0 && (
        <div className="text-center pt-2">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold px-6 py-3 rounded-xl text-xs sm:text-sm transition shadow-sm"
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
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 flex flex-col justify-center">
        <Suspense
          fallback={
            <div className="max-w-2xl mx-auto w-full bg-white rounded-3xl border border-slate-200 p-10 animate-pulse h-72" />
          }
        >
          <ClientOrderTrackerInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
