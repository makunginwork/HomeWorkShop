"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  LineIcon,
} from "@/components/Icons";

const SERVICE_OPTIONS = [
  "งานคำนวณและแบบจำลอง Excel",
  "การบัญชีและการเงิน",
  "แผนธุรกิจและการตลาด",
  "สถิติและการวิจัย SPSS",
  "รายงานและสารสนเทศ (Word / APA)",
  "งานนำเสนอ & Canva / PPTX",
  "วิศวกรรมและวิชาคำนวณ",
  "กฎหมายธุรกิจและการบัญชี",
  "แบบฝึกหัดและใบงาน",
  "อื่นๆ / ปรึกษาทั่วไป",
];

type Props = {
  lineUrl: string;
};

function OrderBriefBuilderInner({ lineUrl }: Props) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || SERVICE_OPTIONS[0];
  const initialRef = searchParams.get("ref") || "";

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
    <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] p-6 sm:p-8 space-y-6">
      {/* Slip Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--rule)] pb-5">
        <div className="space-y-1">
          <span className="font-ledger text-[11px] text-[var(--accent)]">
            ใบสรุปโจทย์ก่อนสั่งงาน
          </span>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--ink)]">
            ช่วยสรุปโจทย์ก่อนส่งเข้า LINE
          </h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            กรอกข้อมูลคร่าวๆ แล้วคัดลอกข้อความไปวางในแชท LINE เพื่อรับการประเมินราคาไวขึ้นครับ
          </p>
        </div>
        <span className="font-ledger text-[11px] text-[var(--ink-faint)] border border-[var(--rule)] px-2.5 py-1 rounded-[2px] self-start shrink-0">
          ประเมินฟรี
        </span>
      </div>

      {/* Ruled Form Inputs */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
              ประเภทงาน
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition"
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
              className="w-full font-ledger bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
            หัวข้องาน / งานอ้างอิง
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="เช่น วิเคราะห์งบการเงิน 3 ปี, รัน SPSS แบบสอบถาม 400 ชุด, สไลด์ฝึกงาน 15 หน้า"
            className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition"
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
            className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:bg-[var(--sheet)] focus:border-[var(--ink)] rounded-[3px] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none transition resize-none"
          />
        </div>
      </div>

      {/* Copyable Dashed-Border Message Slip */}
      <div className="bg-[var(--paper)] border border-dashed border-[var(--rule-strong)] rounded-[3px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--rule)] pb-2.5">
          <span className="font-ledger text-[11px] text-[var(--ink-muted)]">
            ต้นฉบับข้อความพร้อมส่งใน LINE
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] hover:text-[var(--accent)] border border-[var(--rule)] bg-[var(--sheet)] px-2.5 py-1 rounded-[2px] transition cursor-pointer"
          >
            {copied ? (
              <>
                <CheckIcon className="w-3.5 h-3.5 text-[#1F6B3B]" />
                <span className="text-[#1F6B3B]">คัดลอกแล้ว</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-3.5 h-3.5" />
                <span>คัดลอก</span>
              </>
            )}
          </button>
        </div>
        <pre className="text-xs sm:text-[13px] text-[var(--ink)] whitespace-pre-wrap font-sans leading-[1.8]">
          {briefText}
        </pre>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-[var(--paper-subtle)] hover:bg-[var(--ink)] hover:text-[var(--paper)] text-[var(--ink)] border border-[var(--rule-strong)] font-semibold py-3 px-4 rounded-[3px] text-sm transition cursor-pointer"
        >
          {copied ? (
            <CheckIcon className="w-4 h-4" />
          ) : (
            <CopyIcon className="w-4 h-4" />
          )}
          <span>{copied ? "คัดลอกสรุปโจทย์แล้ว" : "1. คัดลอกสรุปโจทย์"}</span>
        </button>
        <a
          href={lineUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[#05b24c] text-white font-semibold py-3 px-4 rounded-[3px] text-sm transition"
        >
          <LineIcon className="w-4 h-4" />
          <span>2. เปิด LINE ส่งแชท</span>
          <ExternalLinkIcon className="w-3.5 h-3.5 opacity-85" />
        </a>
      </div>
    </div>
  );
}

export default function OrderBriefBuilder(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule)] p-8 h-80" />
      }
    >
      <OrderBriefBuilderInner {...props} />
    </Suspense>
  );
}
