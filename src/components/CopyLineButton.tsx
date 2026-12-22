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
      className={`w-full py-2.5 px-4 rounded-[3px] text-xs font-medium border transition flex items-center justify-center gap-2 cursor-pointer ${
        copied
          ? "bg-[var(--ink)] border-[var(--ink)] text-[var(--paper)]"
          : "bg-[var(--sheet)] hover:bg-[var(--paper-subtle)] border-[var(--rule-strong)] text-[var(--ink)]"
      }`}
    >
      {copied ? (
        <CheckIcon className="w-3.5 h-3.5 text-[var(--line-brand)]" />
      ) : (
        <CopyIcon className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
      )}
      <span>{copied ? "คัดลอกลิงก์ LINE เรียบร้อยแล้ว" : "คัดลอกลิงก์แอดไลน์"}</span>
    </button>
  );
}
