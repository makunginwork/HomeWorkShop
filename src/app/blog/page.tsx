import Link from "next/link";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import { resolvePostCoverUrl } from "@/lib/media";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRightIcon, ClockIcon } from "@/components/Icons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "บทความ & เทคนิคการทำงาน",
  description:
    "บทความ ความรู้ และเทคนิคการจัดหน้า Word, สูตร Excel, บัญชี และวิเคราะห์ข้อมูล SPSS จาก James Workspace",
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
    <div className="min-h-screen bg-slate-50/40 flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white border-b border-slate-200/70 py-14 px-6">
        <div className="absolute inset-0 bg-grid-slate pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center space-y-3.5">
          <span className="inline-block text-xs font-bold text-blue-600 bg-white border border-blue-200/80 px-3.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
            Knowledge &amp; Guides
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            บทความ &amp; <span className="text-blue-600">เทคนิค</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            สาระความรู้ เทคนิคการจัดหน้า Word APA, สูตร Excel และการวิเคราะห์สถิติ SPSS
          </p>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-14 px-6 flex-1">
        <div className="max-w-5xl mx-auto">
          {posts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 max-w-lg mx-auto p-8 shadow-xs space-y-3">
              <p className="text-4xl">📝</p>
              <p className="text-slate-900 font-bold text-lg">
                ยังไม่มีบทความเผยแพร่ในขณะนี้
              </p>
              <p className="text-slate-500 text-sm">
                แอดมินกำลังเตรียมบทความและเทคนิคดีๆ กลับมาอ่านเร็วๆ นี้นะครับ
              </p>
              <div className="pt-2">
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition"
                >
                  <span>ดูตัวอย่างผลงานของเรา</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {posts.map((post) => {
                const coverUrl = resolvePostCoverUrl(
                  post.id,
                  post.coverImage,
                  post.updatedAt
                );
                const readMins = estimateReadingMinutes(post.content);
                const excerpt = post.content.replace(/\s+/g, " ").trim().slice(0, 140);

                return (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition duration-300 overflow-hidden flex flex-col"
                  >
                    {coverUrl ? (
                      <div className="aspect-video overflow-hidden bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-blue-50 via-indigo-50 to-slate-100 flex items-center justify-center">
                        <span className="text-5xl">📄</span>
                      </div>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <time>
                            {new Date(post.createdAt).toLocaleDateString("th-TH", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </time>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <ClockIcon className="w-3.5 h-3.5" />
                            อ่าน {readMins} นาที
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition line-clamp-2 leading-snug">
                          {post.title}
                        </h2>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {excerpt}
                          {post.content.length > 140 ? "..." : ""}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                        <span>อ่านบทความเต็ม</span>
                        <ArrowRightIcon className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                      </span>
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
