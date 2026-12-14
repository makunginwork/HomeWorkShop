import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePostCoverUrl } from "@/lib/media";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ClockIcon, LineIcon } from "@/components/Icons";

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

  const desc = post.content.slice(0, 160).replace(/\s+/g, " ").trim();

  return {
    title: post.title,
    description: desc,
    openGraph: {
      type: "article",
      title: post.title,
      description: desc,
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

  const coverUrl = resolvePostCoverUrl(post.id, post.coverImage, post.updatedAt);
  const readMins = Math.max(1, Math.ceil(post.content.trim().length / 600));

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {coverUrl && (
        <div className="w-full max-h-[420px] overflow-hidden bg-slate-100 border-b border-slate-200/70">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverUrl}
            alt={post.title}
            className="w-full h-full object-cover max-h-[420px]"
          />
        </div>
      )}

      <article className="max-w-3xl mx-auto px-6 py-12 flex-1 w-full">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline mb-8"
        >
          ← กลับไปหน้ารายการบทความ
        </Link>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight mb-4">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 mb-8">
          <time>
            เผยแพร่เมื่อ{" "}
            {new Date(post.createdAt).toLocaleDateString("th-TH", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="w-4 h-4 text-slate-400" />
            เวลาอ่านประมาณ {readMins} นาที
          </span>
          {post.updatedAt.getTime() !== post.createdAt.getTime() && (
            <>
              <span>·</span>
              <span>
                อัปเดต{" "}
                {new Date(post.updatedAt).toLocaleDateString("th-TH", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </>
          )}
        </div>

        <hr className="border-slate-100 mb-8" />

        <div className="text-slate-700 leading-8 whitespace-pre-wrap text-base sm:text-[17px]">
          {post.content}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 bg-slate-950 text-white rounded-3xl p-7 sm:p-8 text-center space-y-3.5 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white pointer-events-none" />
          <div className="relative space-y-3">
            <p className="font-bold text-lg sm:text-xl">
              ต้องการผู้ช่วยทำงานเอกสาร Excel, Word, SPSS หรือสไลด์ Canva?
            </p>
            <p className="text-xs sm:text-sm text-slate-300">
              ปรึกษาและประเมินราคาฟรีผ่าน LINE OA ตอบไว ส่งงานตรงเวลา ปลอดภัย 100%
            </p>
            <div className="pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b24c] text-white text-sm font-semibold px-7 py-3 rounded-xl transition shadow-sm"
              >
                <LineIcon className="w-4 h-4" />
                <span>ทักแชทสอบถามเลย</span>
              </Link>
            </div>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
