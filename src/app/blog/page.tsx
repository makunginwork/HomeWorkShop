import Link from "next/link";
import prisma from "@/lib/db";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// ISR: แคชหน้าบทความบน Edge CDN
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "บทความ & เทคนิค",
  description: "บทความ ความรู้ และเทคนิคการทำงานเอกสาร Excel, SPSS และวิชาการจาก James Workspace",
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
      createdAt: true,
      content: false,
      published: false,
      updatedAt: false,
    },
  });
}

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof getPublishedPosts>> = [];
  try {
    posts = await getPublishedPosts();
  } catch {
    // DB ไม่พร้อม
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-14 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">
            บทความ &amp; <span className="text-blue-600">เทคนิค</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            สาระความรู้ เทคนิคการจัดหน้า Word, สูตร Excel, และการวิเคราะห์ข้อมูล SPSS
          </p>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-16 px-6 flex-1">
        <div className="max-w-4xl mx-auto">
          {posts.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100 max-w-lg mx-auto p-8">
              <p className="text-4xl mb-4">📝</p>
              <p className="text-gray-700 font-semibold text-lg">ยังไม่มีบทความในขณะนี้</p>
              <p className="text-gray-400 text-sm mt-2">
                แอดมินกำลังเตรียมบทความและเทคนิคดีๆ กลับมาอ่านเร็วๆ นี้นะครับ!
              </p>
              <Link
                href="/portfolio"
                className="mt-5 inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-full text-sm transition"
              >
                📂 ดูตัวอย่างผลงานของเรา
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition overflow-hidden"
                >
                  {post.coverImage ? (
                    <div className="aspect-video overflow-hidden bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                      <span className="text-4xl">📄</span>
                    </div>
                  )}

                  <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition line-clamp-2">
                      {post.title}
                    </h2>
                    <p className="text-sm text-gray-400">
                      {new Date(post.createdAt).toLocaleDateString("th-TH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
