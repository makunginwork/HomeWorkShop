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
    title: post.title,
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

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex-1 w-full">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition mb-6"
        >
          &larr; กลับไปหน้าบทความ
        </Link>

        <header className="space-y-3 pb-6 border-b border-[var(--rule)]">
          <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-[var(--ink)] leading-snug">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-ledger text-xs text-[var(--ink-faint)]">
            <time>
              {new Date(post.createdAt).toLocaleDateString("th-TH", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="w-3.5 h-3.5" />
              อ่านประมาณ {readMins} นาที
            </span>
          </div>
        </header>

        {coverUrl && (
          <figure className="my-8">
            <div className="w-full max-h-[420px] overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--paper-subtle)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt={post.title}
                className="w-full h-full object-cover max-h-[420px]"
              />
            </div>
          </figure>
        )}

        <div className="py-6 text-[15px] sm:text-base text-[var(--ink)] leading-[1.9] whitespace-pre-wrap">
          {post.content}
        </div>

        <div className="mt-10 bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-bold text-[var(--ink)]">
              ต้องการให้ทีมงานช่วยดูแลงานเอกสารหรือวิเคราะห์ข้อมูล?
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
              ส่งรายละเอียดเข้ามาสอบถามและประเมินราคาฟรีก่อนเริ่มงานได้เลยครับ
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 bg-[var(--line-brand)] hover:bg-[var(--line-brand-hover)] text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition shrink-0"
          >
            <LineIcon className="w-4 h-4" />
            <span>ทักแชท LINE</span>
          </Link>
        </div>
      </article>

      <Footer />
    </div>
  );
}
