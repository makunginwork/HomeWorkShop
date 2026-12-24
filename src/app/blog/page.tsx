import Link from "next/link";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePostCoverUrl } from "@/lib/media";
import { BRAND } from "@/lib/brand";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRightIcon, ClockIcon } from "@/components/Icons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "บทความและคู่มือการทำงาน",
  description: `บทความ ความรู้ และเทคนิคการจัดรูปเล่มเอกสาร สูตร Excel การเงิน และวิเคราะห์ข้อมูล SPSS จาก ${BRAND.name}`,
};

async function getPublishedPosts() {
  return prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      coverImage: true,
      content: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

function estimateReadingMinutes(text: string): number {
  const words = text.trim().length;
  return Math.max(1, Math.ceil(words / 600));
}

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof getPublishedPosts>> = [];
  try {
    posts = await getPublishedPosts();
  } catch {
    // DB unavailable
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      <section className="bg-[var(--sheet)] border-b border-[var(--rule)] py-12 sm:py-14 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-2">
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
            บทความและคู่มือการทำงาน
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-2xl">
            เทคนิคการจัดรูปเล่มเอกสารมาตรฐาน, สูตร Excel สำหรับงานธุรกิจ และการวิเคราะห์ข้อมูลสถิติ SPSS จากประสบการณ์ทำงานจริง
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 px-4 sm:px-6 flex-1">
        <div className="max-w-4xl mx-auto">
          {posts.length === 0 ? (
            <div className="bg-[var(--sheet)] rounded-2xl border border-[var(--rule)] max-w-lg mx-auto p-8 sm:p-10 text-center space-y-4">
              <p className="text-lg font-bold text-[var(--ink)]">
                ยังไม่มีบทความเผยแพร่ในขณะนี้
              </p>
              <p className="text-[var(--ink-muted)] text-sm leading-relaxed">
                ทีมงานกำลังเรียบเรียงบทความและคู่มือการใช้งาน Excel, SPSS และการจัดเอกสาร กลับมาอ่านได้เร็วๆ นี้ครับ
              </p>
              <div className="pt-1">
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 bg-[var(--ink)] hover:bg-black text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition"
                >
                  <span>ดูตัวอย่างผลงานจริง</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const coverUrl = resolvePostCoverUrl(
                  post.id,
                  post.coverImage,
                  post.updatedAt
                );
                const readMins = estimateReadingMinutes(post.content);
                const excerpt = post.content
                  .replace(/\s+/g, " ")
                  .trim()
                  .slice(0, 160);

                return (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col sm:flex-row gap-5 bg-[var(--sheet)] rounded-xl border border-[var(--rule)] hover:border-[var(--rule-strong)] p-5 sm:p-6 transition"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3 font-ledger text-xs text-[var(--ink-faint)]">
                        <time>
                          {new Date(post.createdAt).toLocaleDateString(
                            "th-TH",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </time>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <ClockIcon className="w-3.5 h-3.5" />
                          <span>อ่าน {readMins} นาที</span>
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-[var(--ink)] leading-snug">
                        {post.title}
                      </h2>
                      <p className="text-sm text-[var(--ink-muted)] leading-relaxed line-clamp-2">
                        {excerpt}
                        {post.content.length > 160 ? "..." : ""}
                      </p>
                    </div>

                    {coverUrl && (
                      <div className="w-full sm:w-44 aspect-[16/10] rounded-lg overflow-hidden bg-[var(--paper-subtle)] shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
