"use client";

import { useState } from "react";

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
      className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-2 ${
        copied
          ? "bg-green-50 border-green-300 text-green-700"
          : "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-600"
      }`}
    >
      <span>{copied ? "✓ คัดลอกลิงก์ LINE แล้ว" : "📋 คัดลอกลิงก์แอดไลน์"}</span>
    </button>
  );
}
