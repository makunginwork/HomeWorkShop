import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// ISR: แคชหน้ารายละเอียดบทความบน Edge CDN
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug, published: true },
    select: { title: true, content: true },
  });

  if (!post) {
    return { title: "ไม่พบบทความ" };
  }

  return {
    title: post.title,
    description: post.content.slice(0, 160).replace(/\n/g, " "),
    openGraph: {
      title: post.title,
      description: post.content.slice(0, 160).replace(/\n/g, " "),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await prisma.post.findUnique({
    where: { slug, published: true },
  });

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {post.coverImage && (
        <div className="w-full max-h-96 overflow-hidden bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <article className="max-w-3xl mx-auto px-6 py-12 flex-1 w-full">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline mb-8"
        >
          ← กลับไปหน้ารายการบทความ
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-4">
          {post.title}
        </h1>

        <p className="text-sm text-gray-400 mb-8">
          เผยแพร่เมื่อ{" "}
          {new Date(post.createdAt).toLocaleDateString("th-TH", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
          {post.updatedAt.getTime() !== post.createdAt.getTime() && (
            <span>
              {" "}
              · แก้ไขล่าสุด{" "}
              {new Date(post.updatedAt).toLocaleDateString("th-TH", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          )}
        </p>

        <hr className="border-gray-100 mb-8" />

        <div className="prose prose-gray max-w-none">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-base">
            {post.content}
          </p>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 bg-blue-50/70 border border-blue-100 rounded-2xl p-6 text-center space-y-3">
          <p className="font-bold text-gray-800 text-base">
            ต้องการผู้ช่วยทำงานเอกสาร Excel, Word หรือ SPSS?
          </p>
          <p className="text-xs text-gray-500">
            ปรึกษาและประเมินราคาฟรีผ่าน LINE OA ตอบไว ส่งงานตรงเวลาครับ
          </p>
          <Link
            href="/contact"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-6 py-2.5 rounded-full transition shadow-sm"
          >
            💬 ทักแชทสอบถามเลย
          </Link>
        </div>
      </article>

      <Footer />
    </div>
  );
}
