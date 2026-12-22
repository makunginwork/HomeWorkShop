import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePostCoverUrl } from "@/lib/media";
import { BRAND } from "@/lib/brand";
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
    title: `${post.title} | ${BRAND.name}`,
    description: desc,
    openGraph: {
      type: "article",
      title: post.title,
      description: desc,
      siteName: BRAND.name,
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

  const coverUrl = resolvePostCoverUrl(
    post.id,
    post.coverImage,
    post.updatedAt
  );
  const readMins = Math.max(1, Math.ceil(post.content.trim().length / 600));

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      <article className="max-w-[65ch] mx-auto px-6 py-12 sm:py-16 flex-1 w-full">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 font-ledger text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] transition mb-8"
        >
          ← กลับไปหน้ารายการบทความ
        </Link>

        <header className="space-y-4">
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--ink)] leading-[1.35] tracking-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-ledger text-xs text-[var(--ink-faint)]">
            <time>
              เผยแพร่เมื่อ{" "}
              {new Date(post.createdAt).toLocaleDateString("th-TH", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
            <span>/</span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="w-3.5 h-3.5" />
              เวลาอ่านประมาณ {readMins} นาที
            </span>
            {post.updatedAt.getTime() !== post.createdAt.getTime() && (
              <>
                <span>/</span>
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
        </header>

        <hr className="border-0 border-t border-[var(--rule-strong)] my-8" />

        {coverUrl && (
          <figure className="mb-9">
            <div className="w-full max-h-[420px] overflow-hidden rounded-[3px] border border-[var(--rule)] bg-[var(--paper-subtle)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt={post.title}
                className="w-full h-full object-cover max-h-[420px]"
              />
            </div>
          </figure>
        )}

        <div className="text-[var(--ink)] leading-[1.85] whitespace-pre-wrap text-base sm:text-[17px]">
          {post.content}
        </div>

        {/* Double-Ruled Editorial Inquiry Strip */}
        <aside className="mt-16 bg-[var(--sheet)] border-y-2 border-[var(--ink)] px-6 sm:px-8 py-8 space-y-4">
          <div className="space-y-2">
            <span className="font-ledger text-[11px] text-[var(--accent)]">
              บริการจาก {BRAND.name}
            </span>
            <p className="font-editorial font-bold text-lg sm:text-xl text-[var(--ink)] leading-snug">
              ต้องการผู้ช่วยทำงานเอกสาร Excel, Word, SPSS หรือสไลด์ Canva?
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-[1.8]">
              ปรึกษาและประเมินราคาฟรีผ่าน LINE OA ตอบไว ส่งงานตรงเวลา และรักษาความลับลูกค้า 100%
            </p>
          </div>
          <div className="pt-1">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[var(--line-brand)] hover:bg-[#05b24c] text-white text-sm font-semibold px-6 py-3 rounded-[3px] transition"
            >
              <LineIcon className="w-4 h-4" />
              <span>ทักแชทสอบถามและประเมินราคา</span>
            </Link>
          </div>
        </aside>
      </article>

      <Footer />
    </div>
  );
}
