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
  title: "บทความ & เทคนิคการทำงาน",
  description: `บทความ ความรู้ และเทคนิคการจัดหน้า Word, สูตร Excel, บัญชี และวิเคราะห์ข้อมูล SPSS จาก ${BRAND.name}`,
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
    // DB ไม่พร้อม
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <Navbar />

      {/* Editorial Journal Header */}
      <section className="border-b border-[var(--rule-strong)] bg-[var(--paper)] py-12 sm:py-16 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex items-center gap-3 font-ledger text-xs text-[var(--ink-muted)]">
              <span className="inline-block w-2 h-2 bg-[var(--accent)]" />
              <span>วารสารและบันทึกเทคนิค · {BRAND.name}</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[var(--ink)] leading-[1.25] tracking-tight">
              บทความและคู่มือการทำงาน
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-[1.8]">
              สาระความรู้ เทคนิคการจัดหน้า Word มาตรฐาน APA, สูตร Excel และการวิเคราะห์สถิติ SPSS จากประสบการณ์ทำงานจริง
            </p>
          </div>
          <div className="font-ledger text-xs text-[var(--ink-faint)] border-t sm:border-t-0 sm:border-l border-[var(--rule)] pt-3 sm:pt-0 sm:pl-6 shrink-0">
            <span className="block text-[var(--ink)] font-semibold text-lg">
              {String(posts.length).padStart(2, "0")}
            </span>
            <span>บทความเผยแพร่</span>
          </div>
        </div>
      </section>

      {/* Editorial Journal Index */}
      <section className="py-12 sm:py-16 px-6 flex-1">
        <div className="max-w-5xl mx-auto">
          {posts.length === 0 ? (
            <div className="bg-[var(--sheet)] rounded-[3px] border border-[var(--rule-strong)] max-w-xl mx-auto p-10 text-center space-y-4">
              <p className="font-ledger text-xs text-[var(--ink-faint)]">
                00 · ยังไม่มีรายการ
              </p>
              <p className="font-editorial text-xl font-bold text-[var(--ink)]">
                ยังไม่มีบทความเผยแพร่ในขณะนี้
              </p>
              <p className="text-[var(--ink-muted)] text-sm leading-relaxed">
                ทีมงานกำลังเรียบเรียงบทความและเทคนิคการทำงานเอกสาร ข้อมูล และสถิติ กลับมาอ่านได้เร็วๆ นี้ครับ
              </p>
              <div className="pt-2">
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 bg-[var(--ink)] hover:bg-[#2a2a28] text-[var(--paper)] font-semibold px-6 py-2.5 rounded-[3px] text-sm transition"
                >
                  <span>ดูแฟ้มตัวอย่างผลงาน</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="border-t border-[var(--rule-strong)] divide-y divide-[var(--rule)]">
              {posts.map((post, idx) => {
                const coverUrl = resolvePostCoverUrl(
                  post.id,
                  post.coverImage,
                  post.updatedAt
                );
                const readMins = estimateReadingMinutes(post.content);
                const excerpt = post.content
                  .replace(/\s+/g, " ")
                  .trim()
                  .slice(0, 180);

                return (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 py-8 items-start hover:bg-[var(--sheet)] transition-colors px-3 -mx-3 rounded-[3px]"
                  >
                    {/* Left Column: Index, Date, Reading Time */}
                    <div className="md:col-span-3 space-y-2 font-ledger text-xs text-[var(--ink-faint)] pt-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[var(--accent)] font-semibold">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <time className="text-[var(--ink-muted)]">
                          {new Date(post.createdAt).toLocaleDateString("th-TH", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </time>
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-[var(--ink-faint)]">
                        <ClockIcon className="w-3.5 h-3.5" />
                        <span>อ่าน {readMins} นาที</span>
                      </div>
                    </div>

                    {/* Right Column: Title, Excerpt & Optional Cover */}
                    <div className="md:col-span-9 flex flex-col sm:flex-row gap-6 justify-between items-start">
                      <div className="space-y-2.5 flex-1">
                        <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-[1.4]">
                          {post.title}
                        </h2>
                        <p className="text-sm text-[var(--ink-muted)] leading-[1.8] line-clamp-2">
                          {excerpt}
                          {post.content.length > 180 ? "..." : ""}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] pt-1 transition-colors">
                          <span>อ่านบทความเต็ม</span>
                          <ArrowRightIcon className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>

                      {coverUrl && (
                        <div className="w-full sm:w-44 aspect-[16/10] rounded-[3px] overflow-hidden border border-[var(--rule)] bg-[var(--paper-subtle)] shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverUrl}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>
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
