import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CopyLineButton from "@/components/CopyLineButton";
import OrderBriefBuilder from "@/components/OrderBriefBuilder";
import { BRAND } from "@/lib/brand";
import {
  ClockIcon,
  ExternalLinkIcon,
  LineIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export const metadata: Metadata = {
  title: "ติดต่อสั่งงาน & ประเมินราคาฟรี",
  description: `ช่องทางติดต่อสั่งงาน ${BRAND.name} ผ่าน LINE OA, แบบฟอร์มช่วยสรุปโจทย์ประเมินราคาฟรี, ขั้นตอนการสั่งงาน และคำถามที่พบบ่อย`,
};

const steps = [
  {
    num: "01",
    title: "ทักแชทส่งโจทย์",
    desc: "ส่งไฟล์โจทย์ รายละเอียดงาน และวันกำหนดส่งทาง LINE OA",
  },
  {
    num: "02",
    title: "ประเมินราคาฟรี",
    desc: "แจ้งราคาและระยะเวลาชัดเจน ชำระมัดจำเพื่อยืนยันคิวงาน",
  },
  {
    num: "03",
    title: "ติดตามสถานะ 24 ชม.",
    desc: "รับรหัส HW-XXXX เช็คความคืบหน้าได้ตลอดเวลาผ่านหน้าเว็บ",
  },
  {
    num: "04",
    title: "ตรวจรับไฟล์งาน",
    desc: "ตรวจสอบความเรียบร้อย ชำระส่วนที่เหลือ และรับลิงก์ดาวน์โหลด",
  },
];

const faqs = [
  {
    q: "ประเมินราคาอย่างไร มีค่าใช้จ่ายตอนปรึกษาไหม?",
    a: "ปรึกษาและประเมินราคาฟรี 100% ครับ ราคาจะประเมินตามความยากง่าย ปริมาณเนื้อหา โปรแกรมที่ใช้ และระยะเวลาที่ต้องการใช้งานจริง",
  },
  {
    q: "หากงานส่งไปแล้วมีจุดที่อยากปรับแก้ ทำได้ไหม?",
    a: "สามารถแจ้งปรับแก้ให้ตรงตามขอบเขตและบรีฟที่ตกลงไว้เบื้องต้นได้ฟรีจนกว่าจะเรียบร้อยครับ",
  },
  {
    q: "ข้อมูลส่วนตัวหรือไฟล์งานจะถูกเปิดเผยไหม?",
    a: "ปลอดภัย 100% เราไม่เปิดเผยชื่อ-นามสกุล ข้อมูลลูกค้า สถาบัน หรือไฟล์งานส่วนตัวลงบนหน้าเว็บหรือที่อื่นเด็ดขาด",
  },
  {
    q: "รับงานด่วน (ส่งภายใน 24 ชม.) ได้ไหม?",
    a: "รับได้ครับ สามารถทักมาสอบถามคิวว่างทาง LINE ได้เลย แอดมินจะเช็คคิวและแจ้งเวลาที่ส่งได้ทันที",
  },
  {
    q: "เช็คสถานะงานและรับไฟล์งานทางไหน?",
    a: "หลังยืนยันคิวงาน แอดมินจะส่งรหัสออเดอร์ (เช่น HW-2401) ให้คุณสามารถกรอกเช็คความคืบหน้าและรับลิงก์ไฟล์ได้ที่หน้า เช็คสถานะงาน บนเว็บไซต์นี้ครับ",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Editorial Split Header */}
      <section className="border-b border-[var(--rule-strong)] bg-[var(--paper)] py-12 sm:py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-3 font-ledger text-xs text-[var(--ink-muted)] tracking-wide">
              <span className="inline-block w-2 h-2 bg-[var(--accent)]" />
              <span>ช่องทางติดต่อและประเมินราคา · ไม่มีค่าใช้จ่ายล่วงหน้า</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[var(--ink)] leading-[1.25] tracking-tight">
              ติดต่อสั่งงานผ่าน LINE OA
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl leading-[1.8]">
              เลือกส่งโจทย์โดยตรงผ่านแชท LINE หรือกรอกใบสรุปโจทย์ด้านล่างเพื่อคัดลอกส่งให้ทีมงานประเมินราคาและกำหนดส่งได้อย่างรวดเร็วที่สุด
            </p>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-[var(--rule)] lg:pl-8 space-y-2.5 text-xs">
            <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-2">
              <span className="text-[var(--ink-faint)]">เวลาทำการ</span>
              <span className="font-ledger font-medium text-[var(--ink)]">
                {BRAND.hours}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-2">
              <span className="text-[var(--ink-faint)]">เวลาตอบกลับเฉลี่ย</span>
              <span className="font-ledger font-medium text-[var(--ink)]">
                1–2 ชั่วโมง
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-[var(--ink-faint)]">การรักษาความลับ</span>
              <span className="font-ledger font-medium text-[var(--ink)]">
                100% ไม่เปิดเผยตัวตน
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Section: Direct LINE Card + Project Brief Slip */}
      <section className="py-12 sm:py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Direct LINE OA Desk */}
          <div className="lg:col-span-5 bg-[var(--sheet)] p-6 sm:p-8 rounded-[3px] border border-[var(--rule-strong)] space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--rule)] pb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-[var(--paper-subtle)] border border-[var(--rule)] text-[var(--line-brand)] rounded-[3px] flex items-center justify-center shrink-0">
                  <LineIcon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-[var(--ink)]">
                    LINE Official Account
                  </h2>
                  <p className="font-ledger text-xs text-[var(--ink-muted)] mt-0.5">
                    {BRAND.name}
                  </p>
                </div>
              </div>
              <span className="font-ledger text-[11px] text-[var(--ink-faint)] border border-[var(--rule)] px-2 py-0.5 rounded-[2px]">
                ช่องทางหลัก
              </span>
            </div>

            <div className="space-y-3">
              <a
                href={BRAND.lineUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2.5 w-full bg-[var(--line-brand)] hover:bg-[#05b24c] text-white font-semibold py-3.5 px-5 rounded-[3px] transition text-sm"
              >
                <LineIcon className="w-4 h-4" />
                <span>เพิ่มเพื่อน / ทักแชท LINE</span>
                <ExternalLinkIcon className="w-4 h-4 opacity-85" />
              </a>
              <CopyLineButton url={BRAND.lineUrl} />
            </div>

            <div className="pt-5 border-t border-[var(--rule)] space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <ClockIcon className="w-4 h-4 text-[var(--ink)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--ink)]">
                    เวลาทำการ: {BRAND.hours}
                  </p>
                  <p className="text-[var(--ink-muted)] mt-1 leading-relaxed">
                    ตอบแชทไวภายใน 1–2 ชม. · ส่งรายละเอียดและไฟล์โจทย์ทิ้งไว้ได้ตลอด 24 ชม.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheckIcon className="w-4 h-4 text-[var(--ink)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--ink)]">
                    ข้อมูลและไฟล์งานเป็นความลับ 100%
                  </p>
                  <p className="text-[var(--ink-muted)] mt-1 leading-relaxed">
                    ดูแลข้อมูลทุกออเดอร์อย่างปลอดภัย ไม่เผยแพร่ชื่อ สถาบัน หรือตัวตนลูกค้า
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order Brief Builder Slip */}
          <div className="lg:col-span-7">
            <OrderBriefBuilder lineUrl={BRAND.lineUrl} />
          </div>
        </div>
      </section>

      {/* 4-Step Process — Ruled Ledger Grid */}
      <section className="py-14 sm:py-16 px-6 bg-[var(--paper-subtle)] border-y border-[var(--rule)]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--rule-strong)] pb-4">
            <div className="space-y-1">
              <span className="font-ledger text-xs text-[var(--accent)]">
                ขั้นตอนการทำงาน · 01 — 04
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                ขั้นตอนการสั่งงาน 4 ขั้นตอน
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              โปร่งใสทุกขั้นตอน ตรวจสอบสถานะได้จริงผ่านหน้าเว็บ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] border border-[var(--rule-strong)] bg-[var(--sheet)] rounded-[3px]">
            {steps.map((step) => (
              <div key={step.num} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-ledger text-sm font-semibold text-[var(--accent)]">
                    {step.num}
                  </span>
                  <span className="h-px flex-1 bg-[var(--rule)] ml-3" />
                </div>
                <h3 className="font-editorial font-bold text-[var(--ink)] text-base">
                  {step.title}
                </h3>
                <p className="text-[var(--ink-muted)] text-xs leading-[1.8]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hairline-Divided Minimalist Accordion FAQ */}
      <section className="py-14 sm:py-20 px-6 flex-1 bg-[var(--paper)]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-2.5">
            <span className="font-ledger text-xs text-[var(--accent)]">
              ข้อสงสัยทั่วไป · 01 — 05
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-snug">
              คำถามที่พบบ่อย
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-[1.8]">
              รวมคำตอบเรื่องการประเมินราคา การปรับแก้งาน การเก็บความลับ และขั้นตอนการรับไฟล์
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-[var(--rule-strong)]">
            {faqs.map((item, idx) => (
              <details
                key={item.q}
                className="group border-b border-[var(--rule)] transition-colors"
              >
                <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none select-none">
                  <div className="flex items-baseline gap-4">
                    <span className="font-ledger text-xs text-[var(--ink-faint)] shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold text-sm sm:text-base text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {item.q}
                    </span>
                  </div>
                  <span
                    className="font-ledger text-lg leading-none text-[var(--ink-muted)] group-hover:text-[var(--ink)] shrink-0 w-5 text-center"
                    aria-hidden="true"
                  >
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">−</span>
                  </span>
                </summary>
                <div className="pb-5 pl-8 pr-6 text-xs sm:text-sm text-[var(--ink-muted)] leading-[1.85]">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
