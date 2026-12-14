import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CopyLineButton from "@/components/CopyLineButton";
import OrderBriefBuilder from "@/components/OrderBriefBuilder";
import {
  ChevronDownIcon,
  ClockIcon,
  ExternalLinkIcon,
  LineIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export const metadata: Metadata = {
  title: "ติดต่อสั่งงาน & ประเมินราคาฟรี",
  description:
    "ช่องทางติดต่อสั่งงานผ่าน LINE OA, เครื่องมือช่วยสรุปโจทย์ประเมินราคาฟรี, ขั้นตอนการสั่งงาน และคำถามที่พบบ่อย",
};

const LINE_URL = "https://lin.ee/SX2Ndnk";

const steps = [
  { num: "01", title: "ทักแชทส่งโจทย์", desc: "ส่งไฟล์โจทย์ รายละเอียดงาน และวันกำหนดส่งทาง LINE" },
  { num: "02", title: "ประเมินราคาฟรี", desc: "แจ้งราคาและระยะเวลาชัดเจน ชำระมัดจำเพื่อยืนยันคิวงาน" },
  { num: "03", title: "ติดตามสถานะ 24 ชม.", desc: "รับรหัส HW-XXXX เช็คความคืบหน้าได้ตลอดเวลาผ่านหน้าเว็บ" },
  { num: "04", title: "ตรวจรับไฟล์งาน", desc: "ตรวจสอบความเรียบร้อย ชำระส่วนที่เหลือ และรับลิงก์ดาวน์โหลด" },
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
    <div className="min-h-screen bg-slate-50/40 flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-slate-50/40 border-b border-slate-200/70 py-14 px-6">
        <div className="absolute inset-0 bg-grid-slate pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center space-y-3.5">
          <div className="inline-flex items-center gap-2 bg-white border border-emerald-200 text-emerald-700 text-xs font-semibold px-4 py-1.5 rounded-full shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>ปรึกษาและประเมินราคาฟรี ไม่มีค่าใช้จ่ายล่วงหน้า</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            ติดต่อ<span className="text-[#06C755]">สั่งงาน</span>ผ่าน LINE OA
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            เลือกส่งโจทย์โดยตรงผ่าน LINE หรือใช้เครื่องมือช่วยสรุปโจทย์ด้านล่างเพื่อให้ประเมินราคาได้รวดเร็วที่สุด
          </p>
        </div>
      </section>

      {/* Main 2-Column Section: Direct LINE Card + Interactive Brief Builder */}
      <section className="py-12 sm:py-16 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: LINE OA Direct Card */}
          <div className="lg:col-span-5 bg-white p-7 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#06C755]/10 text-[#06C755] rounded-2xl flex items-center justify-center shrink-0">
                <LineIcon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  LINE Official Account
                </h2>
                <p className="text-xs text-slate-500">
                  James Workspace Support
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <a
                href={LINE_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-[#06C755] hover:bg-[#05b24c] text-white font-semibold py-4 rounded-2xl transition text-base shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5"
              >
                <LineIcon className="w-5 h-5" />
                <span>เพิ่มเพื่อน / ทักแชท LINE</span>
                <ExternalLinkIcon className="w-4 h-4 opacity-80" />
              </a>
              <CopyLineButton url={LINE_URL} />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <ClockIcon className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">
                    เวลาทำการ: ทุกวัน 09:00 – 22:00 น.
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    ตอบแชทไวภายใน 1–2 ชม. · ส่งรายละเอียดทิ้งไว้ได้ตลอด 24 ชม.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheckIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">
                    ข้อมูลและไฟล์งานเป็นความลับ 100%
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    ดูแลข้อมูลทุกออเดอร์อย่างปลอดภัย ไม่เผยแพร่ตัวตนลูกค้า
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order Brief Builder */}
          <div className="lg:col-span-7">
            <OrderBriefBuilder lineUrl={LINE_URL} />
          </div>
        </div>
      </section>

      {/* 4-Step Process */}
      <section className="py-14 px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-1.5 mb-10">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              ขั้นตอนการสั่งงาน 4 ขั้นตอน
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {steps.map((step) => (
              <div
                key={step.num}
                className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/70 space-y-2.5"
              >
                <span className="inline-block font-mono text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg">
                  STEP {step.num}
                </span>
                <h3 className="font-bold text-slate-900 text-sm">{step.title}</h3>
                <p className="text-slate-600 text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Accordion FAQ */}
      <section className="py-14 px-6 flex-1">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              คำถามที่พบบ่อย
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs open:border-blue-300 open:shadow-sm transition"
              >
                <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer list-none font-semibold text-sm text-slate-900">
                  <span>{item.q}</span>
                  <ChevronDownIcon className="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-blue-600" />
                </summary>
                <div className="px-5 pb-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100/80">
                  <p className="pt-3">{item.a}</p>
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
