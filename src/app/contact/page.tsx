import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OrderBriefBuilder from "@/components/OrderBriefBuilder";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "ติดต่องาน & ประเมินราคาฟรี",
  description: `ช่องทางติดต่อ ${BRAND.name} ผ่าน LINE OA พร้อมเครื่องมือสร้างใบบรีฟประเมินราคาฟรีและคำถามที่พบบ่อย`,
};

const faqs = [
  {
    q: "ประเมินราคาอย่างไร มีค่าใช้จ่ายตอนปรึกษาไหม?",
    a: "ปรึกษาและประเมินราคาฟรี 100% ครับ ราคาประเมินตามความซับซ้อน ปริมาณข้อมูล โปรแกรมที่ใช้ และระยะเวลาที่ต้องการใช้งานจริง",
  },
  {
    q: "หากงานส่งไปแล้วมีจุดที่อยากปรับแก้ ทำได้ไหม?",
    a: "สามารถแจ้งปรับแก้ให้ตรงตามขอบเขตและบรีฟที่ตกลงไว้เบื้องต้นได้ฟรีจนกว่าจะเรียบร้อยครับ",
  },
  {
    q: "ข้อมูลส่วนตัวหรือไฟล์งานจะถูกเปิดเผยไหม?",
    a: "ปลอดภัย 100% เราไม่เปิดเผยชื่อ-นามสกุล ข้อมูลลูกค้า องค์กร หรือไฟล์งานส่วนตัวลงบนหน้าเว็บหรือที่อื่นเด็ดขาด",
  },
  {
    q: "รับงานด่วน (ส่งภายใน 24 ชม.) ได้ไหม?",
    a: "รับได้ครับ สามารถทักมาสอบถามคิวว่างทาง LINE ได้เลย แอดมินจะเช็คคิวและแจ้งเวลาที่ส่งมอบได้ทันที",
  },
  {
    q: "เช็คสถานะงานและรับไฟล์งานทางไหน?",
    a: "หลังยืนยันคิวงาน แอดมินจะส่งรหัสออเดอร์ (เช่น HW-2401) ให้คุณสามารถกรอกเช็คความคืบหน้าและรับลิงก์ไฟล์ได้ที่เมนู เช็คสถานะงาน บนเว็บไซต์นี้ครับ",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Clean Centered Contact Flow */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 flex-1">
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-2.5">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
              ติดต่องาน &amp; ประเมินราคาฟรี
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-xl mx-auto">
              เลือกทักแชท LINE ได้ทันที หรือใช้แบบฟอร์มสร้างใบบรีฟงานอัตโนมัติเพื่อช่วยให้คุยรายละเอียดจบไวขึ้น
            </p>
          </div>

          <OrderBriefBuilder lineUrl={BRAND.lineUrl} />

          {/* Clean FAQ */}
          <div className="space-y-5 pt-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">
              คำถามที่พบบ่อย
            </h2>

            <div className="bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] divide-y divide-[var(--rule)] overflow-hidden">
              {faqs.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer list-none select-none hover:bg-[var(--paper)] transition">
                    <span className="font-semibold text-sm sm:text-base text-[var(--ink)]">
                      {item.q}
                    </span>
                    <span
                      className="text-lg leading-none text-[var(--ink-muted)] shrink-0 w-5 text-center"
                      aria-hidden="true"
                    >
                      <span className="group-open:hidden">+</span>
                      <span className="hidden group-open:inline">−</span>
                    </span>
                  </summary>
                  <div className="px-6 pb-5 text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
