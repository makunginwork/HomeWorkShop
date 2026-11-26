import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CopyLineButton from "@/components/CopyLineButton";

export const metadata: Metadata = {
  title: "ติดต่อสั่งงาน",
  description: "ช่องทางติดต่อสั่งงาน — LINE OA, สอบถามราคา, ขั้นตอนการสั่งงาน และคำถามที่พบบ่อย",
};

const LINE_URL = "https://lin.ee/SX2Ndnk";

const steps = [
  { icon: "💬", title: "ทักแชท LINE", desc: "ส่งโจทย์ รายละเอียดงาน และวันกำหนดส่ง" },
  { icon: "💰", title: "ตกลงราคา", desc: "ประเมินราคาฟรี ชำระมัดจำเพื่อจองคิวงาน" },
  { icon: "⏳", title: "รอรับงาน", desc: "เช็คสถานะงานได้ตลอด 24 ชม. ผ่านเว็บ" },
  { icon: "✅", title: "รับไฟล์งาน", desc: "ตรวจงาน ชำระส่วนที่เหลือ และดาวน์โหลดไฟล์" },
];

const faqs = [
  {
    q: "ประเมินราคาอย่างไร มีค่าใช้จ่ายตอนปรึกษาไหม?",
    a: "ปรึกษาและประเมินราคาฟรี 100% ครับ ราคาคิดตามความยากง่าย ความยาว และระยะเวลาที่ต้องการใช้งานจริง",
  },
  {
    q: "หากงานส่งไปแล้วมีจุดที่อยากปรับแก้ ทำได้ไหม?",
    a: "สามารถแจ้งปรับแก้ให้ตรงตามเงื่อนไขที่ตกลงไว้เบื้องต้นได้ฟรีจนกว่าจะเรียบร้อยครับ",
  },
  {
    q: "ข้อมูลส่วนตัวหรือไฟล์งานจะถูกเปิดเผยไหม?",
    a: "ปลอดภัย 100% เราไม่เผยแพร่ชื่อ-นามสกุล ข้อมูลลูกค้า หรือไฟล์ส่วนตัวลงบนหน้าเว็บหรือที่อื่นเด็ดขาด",
  },
  {
    q: "รับงานด่วน (ส่งภายใน 24 ชม.) ได้ไหม?",
    a: "รับได้ครับ ทักมาสอบถามคิวว่างทาง LINE ได้เลย ทีมงานจะเช็คคิวและแจ้งให้ทราบทันที",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-br from-green-50 to-emerald-50 py-14 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">
            ติดต่อ<span className="text-green-600">สั่งงาน</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            ส่งโจทย์หรือรายละเอียดมาปรึกษาและประเมินราคาฟรีก่อนตัดสินใจได้เลยครับ
          </p>
        </div>
      </section>

      {/* LINE OA Contact */}
      <section className="py-14 px-6">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-5">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-4xl">💬</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-1.5">
                LINE Official Account
              </h2>
              <p className="text-gray-500 text-sm">
                กดปุ่มด้านล่างเพื่อเพิ่มเพื่อนและส่งรายละเอียดงาน
              </p>
            </div>

            <div className="space-y-2.5">
              <Link
                href={LINE_URL}
                target="_blank"
                rel="noreferrer"
                className="block w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-4 rounded-2xl transition text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                แอดไลน์สั่งงาน 📱
              </Link>
              <CopyLineButton url={LINE_URL} />
            </div>

            <div className="pt-2 border-t border-gray-100 text-xs text-gray-500 space-y-1">
              <p className="font-semibold text-gray-700">⏰ เวลาทำการ: ทุกวัน 09:00 - 22:00 น.</p>
              <p className="text-gray-400">ตอบแชทไวภายใน 1-2 ชั่วโมง · ทักทิ้งไว้ได้ตลอด 24 ชม.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ขั้นตอนการสั่งงาน */}
      <section className="py-14 px-6 bg-gray-50 border-y border-gray-100">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-10">
            ขั้นตอนการสั่งงานง่ายๆ 4 ขั้นตอน
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {steps.map((step, i) => (
              <div
                key={i}
                className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 text-center space-y-3"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-2xl">
                  {step.icon}
                </div>
                <div className="text-xs text-blue-600 font-semibold">
                  ขั้นตอนที่ {i + 1}
                </div>
                <h3 className="font-bold text-gray-800 text-sm">
                  {step.title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 px-6 flex-1">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl font-bold text-gray-800 text-center">
            คำถามที่พบบ่อย (FAQ)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((item) => (
              <div
                key={item.q}
                className="bg-gray-50/70 p-5 rounded-2xl border border-gray-100 space-y-2"
              >
                <h3 className="font-bold text-gray-800 text-sm">{item.q}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
