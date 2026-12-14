"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/Icons";

export default function CopyLineButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-2 cursor-pointer ${
        copied
          ? "bg-emerald-50 border-emerald-300 text-emerald-700"
          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
      }`}
    >
      {copied ? (
        <CheckIcon className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <CopyIcon className="w-3.5 h-3.5 text-slate-400" />
      )}
      <span>{copied ? "คัดลอกลิงก์ LINE เรียบร้อยแล้ว" : "คัดลอกลิงก์แอดไลน์"}</span>
    </button>
  );
}
