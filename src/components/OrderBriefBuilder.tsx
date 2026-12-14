"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckIcon, CopyIcon, ExternalLinkIcon, LineIcon } from "@/components/Icons";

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
    SERVICE_OPTIONS.includes(initialCategory) ? initialCategory : SERVICE_OPTIONS[0]
  );
  const [topic, setTopic] = useState(initialRef ? `แนวทางคล้าย: ${initialRef}` : "");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);

  const briefText = [
    "สวัสดีครับ สอบถามประเมินราคางานครับ",
    `• ประเภทงาน: ${category}`,
    topic.trim() ? `• หัวข้อ / ตัวอย่างอ้างอิง: ${topic.trim()}` : null,
    deadline ? `• กำหนดส่ง: ${new Date(deadline).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" })}` : "• กำหนดส่ง: (แจ้งเพิ่มเติมในแชท)",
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
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5">
      <div className="space-y-1">
        <span className="inline-block text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
          Order Brief Helper
        </span>
        <h2 className="text-xl font-bold text-slate-900">
          ช่วยสรุปโจทย์ก่อนส่งเข้า LINE
        </h2>
        <p className="text-xs text-slate-500">
          กรอกข้อมูลคร่าวๆ แล้วคัดลอกข้อความไปวางในแชท LINE เพื่อรับการประเมินราคาไวขึ้นครับ
        </p>
      </div>

      <div className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ประเภทงาน
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              วันกำหนดส่ง (ถ้ามี)
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            หัวข้องาน / งานอ้างอิง
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="เช่น วิเคราะห์งบการเงิน 3 ปี, รัน SPSS แบบสอบถาม 400 ชุด, สไลด์ฝึกงาน 15 หน้า"
            className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            รายละเอียดเพิ่มเติม (ไม่บังคับ)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="จำนวนหน้า ไฟล์ที่ต้องการ (Word/Excel/PDF/Canva) หรือเงื่อนไขพิเศษ..."
            className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
          />
        </div>
      </div>

      {/* Generated Message Preview */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-400">
            ตัวอย่างข้อความพร้อมส่งใน LINE
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            {copied ? (
              <>
                <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">คัดลอกแล้ว!</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-3.5 h-3.5" />
                <span>คัดลอกข้อความ</span>
              </>
            )}
          </button>
        </div>
        <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
          {briefText}
        </pre>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-3 px-4 rounded-xl text-sm transition cursor-pointer"
        >
          {copied ? <CheckIcon className="w-4 h-4 text-emerald-600" /> : <CopyIcon className="w-4 h-4" />}
          <span>{copied ? "คัดลอกสรุปโจทย์แล้ว" : "1. คัดลอกสรุปโจทย์"}</span>
        </button>
        <a
          href={lineUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold py-3 px-4 rounded-xl text-sm transition shadow-sm"
        >
          <LineIcon className="w-4 h-4" />
          <span>2. เปิด LINE ส่งแชท</span>
          <ExternalLinkIcon className="w-3.5 h-3.5 opacity-80" />
        </a>
      </div>
    </div>
  );
}

export default function OrderBriefBuilder(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 animate-pulse h-80" />
      }
    >
      <OrderBriefBuilderInner {...props} />
    </Suspense>
  );
}
