"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CopyLineButton from "@/components/CopyLineButton";
import { BRAND } from "@/lib/brand";
import {
  CheckIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  LineIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

const SERVICE_OPTIONS = [
  "โมเดลคำนวณและตาราง Excel",
  "การบัญชีและวิเคราะห์งบการเงิน",
  "แผนธุรกิจและการตลาด",
  "วิเคราะห์สถิติและข้อมูล SPSS",
  "จัดทำเอกสารและรูปเล่มมาตรฐาน",
  "ออกแบบสไลด์ Canva & PowerPoint",
  "โมเดลคำนวณและวิศวกรรม",
  "สรุปกฎหมายธุรกิจและการบัญชี",
  "วิเคราะห์โจทย์และสรุปข้อมูลเฉพาะทาง",
  "อื่นๆ / ปรึกษาทั่วไป",
];

type Props = {
  lineUrl: string;
};

function OrderBriefBuilderInner({ lineUrl }: Props) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialRef = searchParams.get("ref") || "";
  const hasPrefill = Boolean(initialCategory || initialRef);

  const [activeTab, setActiveTab] = useState<"direct" | "brief">(
    hasPrefill ? "brief" : "direct"
  );
  const [category, setCategory] = useState(
    SERVICE_OPTIONS.includes(initialCategory)
      ? initialCategory
      : SERVICE_OPTIONS[0]
  );
  const [topic, setTopic] = useState(
    initialRef ? `แนวทางคล้าย: ${initialRef}` : ""
  );
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);

  const briefText = [
    "สวัสดีครับ สอบถามประเมินราคางานครับ",
    `• ประเภทงาน: ${category}`,
    topic.trim() ? `• หัวข้อ / ตัวอย่างอ้างอิง: ${topic.trim()}` : null,
    deadline
      ? `• กำหนดส่ง: ${new Date(deadline).toLocaleDateString("th-TH", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}`
      : "• กำหนดส่ง: (แจ้งเพิ่มเติมในแชท)",
    notes.trim() ? `• รายละเอียดเพิ่มเติม: ${notes.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
      {/* Clean 2-Tab Switcher */}
      <div className="p-2 bg-[var(--paper-subtle)] border-b border-[var(--rule)] grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("direct")}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === "direct"
              ? "bg-[var(--sheet)] text-[var(--ink)] shadow-xs"
              : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
          }`}
        >
          ทักแชท LINE ทันที
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("brief")}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === "brief"
              ? "bg-[var(--sheet)] text-[var(--ink)] shadow-xs"
              : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
          }`}
        >
          สร้างใบบรีฟประเมินราคา
        </button>
      </div>

      {/* Tab 1: Direct LINE Contact (Default, Zero Friction) */}
      {activeTab === "direct" ? (
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">
              แอด LINE ส่งโจทย์ได้เลย (เร็วที่สุด)
            </h2>
            <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
              ส่งไฟล์แนบ รายละเอียดงาน และวันกำหนดส่งเข้ามาในแชท LINE เพื่อประเมินราคาฟรี ไม่มีค่าใช้จ่ายล่วงหน้า
            </p>
          </div>

          <div className="max-w-md mx-auto space-y-3">
            <a
              href={lineUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2.5 w-full bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold py-3.5 px-5 rounded-lg transition text-sm sm:text-base shadow-xs"
            >
              <LineIcon className="w-5 h-5" />
              <span>เปิดแชท LINE OA ({BRAND.name})</span>
              <ExternalLinkIcon className="w-4 h-4 opacity-85" />
            </a>
            <CopyLineButton url={lineUrl} />
          </div>

          <div className="pt-5 border-t border-[var(--rule)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[var(--ink-muted)]">
            <div className="flex items-start gap-2.5">
              <ClockIcon className="w-4 h-4 text-[var(--ink)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  เวลาทำการ {BRAND.hours}
                </p>
                <p className="mt-0.5">ตอบแชทไวภายใน 1–2 ชม. ส่งโจทย์ทิ้งไว้ได้ 24 ชม.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheckIcon className="w-4 h-4 text-[var(--ink)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  เก็บความลับข้อมูลลูกค้า 100%
                </p>
                <p className="mt-0.5">ไม่เปิดเผยชื่อ องค์กร หรือไฟล์งานส่วนตัวเด็ดขาด</p>
              </div>
            </div>
          </div>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setActiveTab("brief")}
              className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
            >
              ยังไม่รู้จะพิมพ์เริ่มยังไง? กดเปิดแบบฟอร์มช่วยร่างข้อความส่ง LINE
            </button>
          </div>
        </div>
      ) : (
        /* Tab 2: Interactive Order Brief Builder */
        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[var(--ink)]">
              สร้างใบบรีฟงานอัตโนมัติ
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
              กรอกข้อมูลคร่าวๆ เพื่อสร้างข้อความสรุปพร้อมคัดลอกส่งในแชท LINE ให้ประเมินราคาได้ไวขึ้น
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  ประเภทงาน
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  วันกำหนดส่ง (ถ้ามี)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full font-ledger bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                หัวข้องาน / ตัวอย่างอ้างอิง
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="เช่น วิเคราะห์งบการเงิน 3 ปี, รัน SPSS แบบสอบถาม 400 ชุด, สไลด์นำเสนอ 15 หน้า"
                className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                รายละเอียดเพิ่มเติม (ไม่บังคับ)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="จำนวนหน้า ไฟล์ที่ต้องการ (Word/Excel/PDF/Canva) หรือเงื่อนไขพิเศษ..."
                className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition resize-none"
              />
            </div>
          </div>

          {/* Preview Box */}
          <div className="bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                ข้อความพร้อมส่งในแชท LINE
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper-subtle)] border border-[var(--rule)] bg-[var(--sheet)] px-2.5 py-1 rounded-md transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-3.5 h-3.5" />
                    <span>คัดลอก</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs sm:text-[13px] text-[var(--ink)] whitespace-pre-wrap font-sans leading-relaxed">
              {briefText}
            </pre>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] text-[var(--ink)] border border-[var(--rule-strong)] font-semibold py-3 px-4 rounded-lg text-sm transition cursor-pointer"
            >
              {copied ? (
                <CheckIcon className="w-4 h-4 text-emerald-600" />
              ) : (
                <CopyIcon className="w-4 h-4" />
              )}
              <span>{copied ? "คัดลอกเรียบร้อย" : "1. คัดลอกข้อความ"}</span>
            </button>
            <a
              href={lineUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold py-3 px-4 rounded-lg text-sm transition"
            >
              <LineIcon className="w-4 h-4" />
              <span>2. เปิดแชท LINE</span>
              <ExternalLinkIcon className="w-3.5 h-3.5 opacity-85" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderBriefBuilder(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] p-8 h-80" />
      }
    >
      <OrderBriefBuilderInner {...props} />
    </Suspense>
  );
}
