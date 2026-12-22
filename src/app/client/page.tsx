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

function StatusStamp({ status }: { status: OrderStatus }) {
  switch (status) {
    case "PENDING_DEPOSIT":
      return (
        <span className="inline-flex items-center font-ledger text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-[2px] border border-[#9A6B21] text-[#855A18] bg-[#FBF6EB] shrink-0">
          รอมัดจำ / ยืนยันคิว
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center font-ledger text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-[2px] border border-[var(--ink)] text-[var(--ink)] bg-[var(--paper-subtle)] shrink-0">
          กำลังดำเนินการ
        </span>
      );
    case "DELIVERED":
      return (
        <span className="inline-flex items-center font-ledger text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-[2px] border border-[#1F6B3B] text-[#1F6B3B] bg-[#EEF7F1] shrink-0">
          ส่งมอบงานเรียบร้อย
        </span>
      );
    default:
      return null;
  }
}

function ProgressTracker({ status }: { status: OrderStatus }) {
  const steps = [
    { key: "PENDING_DEPOSIT", num: "01", label: "ยืนยันคิว" },
    { key: "IN_PROGRESS", num: "02", label: "กำลังจัดทำ" },
    { key: "DELIVERED", num: "03", label: "ส่งมอบไฟล์" },
  ];

  const currentIdx =
    status === "DELIVERED" ? 2 : status === "IN_PROGRESS" ? 1 : 0;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-4 right-4 top-3 h-px bg-[var(--rule-strong)]" />
        <div
          className="absolute left-4 top-3 h-[2px] bg-[var(--ink)] transition-all duration-500"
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
            <div key={s.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-6 h-6 rounded-[2px] flex items-center justify-center font-ledger text-[11px] font-semibold border transition ${
                  isCurrent
                    ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                    : isDone
                    ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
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
                className={`text-[11px] mt-2 whitespace-nowrap ${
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
      style: "border-[var(--rule-strong)] text-[var(--ink-muted)] bg-[var(--paper)]",
    };
  if (diffDays === 1)
    return {
      text: "ครบกำหนดพรุ่งนี้",
      style: "border-[#9A6B21] text-[#855A18] bg-[#FBF6EB]",
    };
  if (diffDays === 0)
    return {
      text: "ครบกำหนดวันนี้",
      style: "border-[#9A6B21] text-[#855A18] bg-[#FBF6EB]",
    };
  return {
    text: `เลยกำหนด ${Math.abs(diffDays)} วัน`,
    style: "border-[var(--accent)] text-[var(--accent)] bg-[#FDF2F1]",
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
    <div className="max-w-2xl mx-auto space-y-8 w-full">
      {/* Docket Lookup Slip */}
      <div className="bg-[var(--sheet)] p-6 sm:p-8 rounded-[3px] border border-[var(--rule-strong)] space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-ledger text-[11px] text-[var(--accent)]">
              <span className="inline-block w-1.5 h-1.5 bg-[var(--accent)]" />
              <span>ทะเบียนตรวจสอบสถานะงาน · 24 ชม.</span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              ใบติดตามสถานะงาน
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
              กรอกรหัสงานหรือเบอร์โทรศัพท์เพื่อตรวจสอบความคืบหน้า กำหนดส่งมอบ และรับลิงก์ไฟล์งาน
            </p>
          </div>
          <div className="w-10 h-10 bg-[var(--paper-subtle)] border border-[var(--rule)] text-[var(--ink)] rounded-[3px] flex items-center justify-center shrink-0">
            <PackageIcon className="w-5 h-5" />
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-[var(--ink-faint)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="กรอกรหัสงาน (เช่น HW-2401) หรือ เบอร์โทรศัพท์"
              className="w-full bg-[var(--paper)] border border-[var(--rule-strong)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] pl-10 pr-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition font-ledger"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-semibold py-3 rounded-[3px] text-sm transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? "กำลังตรวจสอบข้อมูล..." : "ตรวจสอบสถานะงาน"}
          </button>
        </form>

        <div className="flex items-center gap-2 text-[11px] text-[var(--ink-faint)] pt-1 border-t border-[var(--rule)]">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
          <span>
            ระบบปกป้องความเป็นส่วนตัว — แสดงเฉพาะเจ้าของรหัสงานหรือเบอร์โทรเท่านั้น
          </span>
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-[#FDF2F1] border border-[var(--accent)] text-[var(--accent)] rounded-[3px] p-4 text-xs sm:text-sm animate-fade-in">
          {errorMessage}
        </div>
      )}

      {/* Orders Docket Slips */}
      {orders.length > 0 && (
        <div className="space-y-5 animate-slide-up">
          <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2.5">
            <h2 className="font-ledger text-xs font-semibold text-[var(--ink-muted)]">
              พบใบงานทั้งหมด {orders.length} รายการ
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4 cursor-pointer"
            >
              ค้นหารายการอื่น
            </button>
          </div>

          {orders.map((order) => {
            const countdown = getDueCountdown(order.dueDate, order.status);
            return (
              <article
                key={order.id}
                className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] p-6 sm:p-7 space-y-5"
              >
                {/* Docket Top Band */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {order.orderCode && (
                        <button
                          type="button"
                          onClick={() => copyOrderCode(order.orderCode!, order.id)}
                          title="คลิกเพื่อคัดลอกรหัสงาน"
                          className="inline-flex items-center gap-1.5 font-ledger text-xs font-semibold bg-[var(--paper-subtle)] hover:bg-[var(--paper)] border border-[var(--rule-strong)] text-[var(--ink)] px-2.5 py-1 rounded-[2px] transition cursor-pointer"
                        >
                          <span>{order.orderCode}</span>
                          {copiedId === order.id ? (
                            <CheckIcon className="w-3 h-3 text-[#1F6B3B]" />
                          ) : (
                            <CopyIcon className="w-3 h-3 text-[var(--ink-faint)]" />
                          )}
                        </button>
                      )}
                      {countdown && (
                        <span
                          className={`font-ledger text-[11px] font-medium px-2 py-0.5 rounded-[2px] border ${countdown.style}`}
                        >
                          {countdown.text}
                        </span>
                      )}
                    </div>
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[var(--ink)] leading-snug">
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
                  <StatusStamp status={order.status} />
                </div>

                {/* Perforated Dashed Divider */}
                <hr className="border-0 border-t border-dashed border-[var(--rule-strong)]" />

                {/* 3-Step Hairline Progress */}
                <ProgressTracker status={order.status} />

                {/* Ledger Meta Table */}
                <div className="grid grid-cols-2 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] bg-[var(--paper)] rounded-[3px] border border-[var(--rule)] text-xs">
                  <div className="p-3.5">
                    <span className="text-[var(--ink-faint)] block mb-1">
                      ยอดค่าบริการ
                    </span>
                    <span className="font-ledger font-semibold text-[var(--ink)] text-sm">
                      ฿{Number(order.totalPrice).toLocaleString("th-TH")}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <span className="text-[var(--ink-faint)] block mb-1">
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
                  <div className="col-span-2 sm:col-span-1 p-3.5">
                    <span className="text-[var(--ink-faint)] block mb-1">
                      อัปเดตล่าสุด
                    </span>
                    <span className="font-ledger font-medium text-[var(--ink-muted)] inline-flex items-center gap-1.5">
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

                {/* File Delivery Box */}
                {order.status === "DELIVERED" && order.fileLink ? (
                  <a
                    href={order.fileLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-[#1F6B3B] hover:bg-[#17552E] text-white font-semibold py-3.5 px-5 rounded-[3px] text-sm transition"
                  >
                    <span>ดาวน์โหลดไฟล์งานฉบับสมบูรณ์</span>
                    <ExternalLinkIcon className="w-4 h-4" />
                  </a>
                ) : (
                  <div className="bg-[var(--paper-subtle)] border border-[var(--rule)] text-[var(--ink-muted)] rounded-[3px] p-3.5 text-xs text-center leading-relaxed">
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

      {/* Helpful Footer CTA when searched with no results */}
      {hasSearched && orders.length === 0 && (
        <div className="text-center pt-2">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[var(--line-brand)] hover:bg-[#05b24c] text-white font-semibold px-6 py-3 rounded-[3px] text-xs sm:text-sm transition"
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
            <div className="max-w-2xl mx-auto w-full bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] p-10 h-72" />
          }
        >
          <ClientOrderTrackerInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
