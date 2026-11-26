"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { OrderStatus } from "@/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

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
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
          รอมัดจำ / ยืนยันคิว
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
          กำลังดำเนินการ
        </span>
      );
    case "DELIVERED":
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          ส่งมอบงานเรียบร้อย
        </span>
      );
    default:
      return null;
  }
}

function ProgressTracker({ status }: { status: OrderStatus }) {
  const steps = [
    { key: "PENDING_DEPOSIT", label: "รอมัดจำ" },
    { key: "IN_PROGRESS", label: "กำลังทำ" },
    { key: "DELIVERED", label: "ส่งมอบงาน" },
  ];

  const currentIdx =
    status === "DELIVERED" ? 2 : status === "IN_PROGRESS" ? 1 : 0;

  return (
    <div className="py-3">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 -z-0"></div>
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 transition-all duration-500 -z-0"
          style={{ width: `${(currentIdx / 2) * 100}%` }}
        ></div>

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
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {isDone ? "✓" : idx + 1}
              </div>
              <span
                className={`text-[11px] mt-1.5 font-medium whitespace-nowrap ${
                  isCurrent
                    ? "text-blue-700 font-bold"
                    : isDone
                    ? "text-gray-700"
                    : "text-gray-400"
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

function ClientOrderTrackerInner() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialCode);
  const [isLoading, setIsLoading] = useState(Boolean(initialCode.trim()));
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  // ค้นหาอัตโนมัติถ้าเปิดผ่านลิงก์ ?code=HW-XXXX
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

  return (
    <div className="max-w-xl mx-auto space-y-6 w-full">
      {/* Card Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 text-center space-y-3">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mx-auto shadow-xs">
          📦
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            ติดตามสถานะงานของคุณ
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            ตรวจสอบความคืบหน้า กำหนดส่งมอบ และดาวน์โหลดไฟล์งานได้ตลอด 24 ชั่วโมง
          </p>
        </div>

        {/* Search Box */}
        <form onSubmit={handleSearch} className="pt-3 space-y-3">
          <div className="relative">
            <input
              type="text"
              required
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="กรอกรหัสงาน (เช่น HW-2401) หรือ เบอร์โทรศัพท์"
              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-blue-500 rounded-2xl px-4 py-3.5 text-sm text-center outline-none focus:ring-4 focus:ring-blue-100 transition shadow-inner font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 rounded-2xl text-sm transition shadow-md hover:shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span>⏳ กำลังตรวจสอบ...</span>
            ) : (
              <span>🔍 ตรวจสอบสถานะงาน</span>
            )}
          </button>
        </form>

        <p className="text-[11px] text-gray-400 pt-1">
          💡 รหัสติดตามงานสามารถสอบถามได้จากแอดมินในแชท LINE ตอนสั่งงาน
        </p>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs space-y-2 text-center animate-fade-in">
          <p className="font-semibold">⚠️ {errorMessage}</p>
          <div className="pt-1">
            <Link
              href="/contact"
              className="inline-block bg-white text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg font-medium text-[11px] transition shadow-xs"
            >
              สอบถามแอดมินทาง LINE →
            </Link>
          </div>
        </div>
      )}

      {/* Search Results */}
      {hasSearched && orders.length > 0 && (
        <div className="space-y-4 animate-scale-up">
          <div className="flex items-center justify-between px-2 text-xs">
            <span className="font-bold text-gray-700">
              พบ {orders.length} รายการงาน
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="text-blue-600 hover:underline font-medium"
            >
              ค้นหารหัสอื่น ✕
            </button>
          </div>

          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4"
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {order.orderCode && (
                      <span className="inline-block font-mono font-bold text-xs bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-lg">
                        รหัส: {order.orderCode}
                      </span>
                    )}
                    {order.customer?.displayName && (
                      <span className="text-xs text-gray-500">
                        คุณ {order.customer.displayName}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-900 text-base leading-snug">
                    {order.title}
                  </h3>
                </div>
                <StatusBadge status={order.status} />
              </div>

              {/* Progress bar */}
              <ProgressTracker status={order.status} />

              {/* Details grid */}
              <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-gray-400 block text-[11px]">ยอดค่าบริการ</span>
                  <span className="font-semibold text-gray-800">
                    ฿{Number(order.totalPrice).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[11px]">กำหนดส่งมอบ</span>
                  <span className="font-semibold text-gray-800">
                    {order.dueDate
                      ? new Date(order.dueDate).toLocaleString("th-TH", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })
                      : "ตามที่ตกลงในแชท"}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-gray-400 block text-[11px]">อัปเดตล่าสุด</span>
                  <span className="font-semibold text-gray-700">
                    {new Date(order.updatedAt).toLocaleDateString("th-TH")}
                  </span>
                </div>
              </div>

              {/* File download button if DELIVERED */}
              {order.status === "DELIVERED" && order.fileLink && (
                <div className="pt-1">
                  <a
                    href={order.fileLink}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 rounded-xl text-xs transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-center"
                  >
                    <span>📥 ดาวน์โหลดไฟล์งานสำเร็จ</span>
                  </a>
                </div>
              )}

              {/* Contact button */}
              <div className="pt-2 text-center">
                <Link
                  href="/contact"
                  className="text-xs text-gray-400 hover:text-blue-600 transition"
                >
                  มีข้อสงสัยหรือต้องการปรับแก้งาน? ทัก LINE แอดมินได้เลย →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ClientDashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/40 via-white to-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 py-10 px-4 sm:px-6 flex items-start justify-center">
        <Suspense
          fallback={
            <div className="text-center py-20 text-gray-400 text-sm">
              ⏳ กำลังโหลดระบบติดตามงาน...
            </div>
          }
        >
          <ClientOrderTrackerInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
