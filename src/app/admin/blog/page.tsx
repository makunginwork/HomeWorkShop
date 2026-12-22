"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import type { Post } from "@/types";

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [titleInput, setTitleInput] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [contentInput, setContentInput] = useState("");
  const [coverImageInput, setCoverImageInput] = useState("");
  const [publishedInput, setPublishedInput] = useState(true);

  const [isLoadingPostDetail, setIsLoadingPostDetail] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/posts");
      if (res.ok) setPosts(await res.json());
    } catch {
      showToast("ไม่สามารถโหลดบทความได้", "error");
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/posts");
        if (res.ok && !cancelled) {
          const data = await res.json();
          setPosts(data);
        }
      } catch {
        if (!cancelled) showToast("ไม่สามารถโหลดบทความได้", "error");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const openCreateModal = () => {
    setEditingPost(null);
    setTitleInput("");
    setSlugInput(`article-${Date.now().toString(36)}`);
    setContentInput("");
    setCoverImageInput("");
    setPublishedInput(true);
    setModalError("");
    setIsModalOpen(true);
  };

  const openEditModal = async (post: Post) => {
    setEditingPost(post);
    setTitleInput(post.title);
    setSlugInput(post.slug);
    setCoverImageInput(post.coverImage || "");
    setPublishedInput(post.published);
    setContentInput("");
    setModalError("");
    setIsModalOpen(true);
    setIsLoadingPostDetail(true);

    try {
      const res = await fetch(`/api/admin/posts/${post.id}`);
      if (res.ok) {
        const full: Post = await res.json();
        setContentInput(full.content || "");
      } else {
        setModalError("ไม่สามารถโหลดเนื้อหาบทความได้");
      }
    } catch {
      setModalError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setIsLoadingPostDetail(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPost(null);
    setModalError("");
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const webp = canvas.toDataURL("image/webp", 0.82);
          setCoverImageInput(
            webp.startsWith("data:image/webp")
              ? webp
              : canvas.toDataURL("image/jpeg", 0.82)
          );
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");
    if (!titleInput.trim() || !slugInput.trim() || !contentInput.trim()) {
      setModalError("กรุณากรอก หัวข้อ, Slug URL และเนื้อหาให้ครบถ้วน");
      return;
    }

    setIsSaving(true);
    const payload = {
      title: titleInput.trim(),
      slug: slugInput.trim().toLowerCase().replace(/\s+/g, "-"),
      content: contentInput.trim(),
      coverImage: coverImageInput.trim() || undefined,
      published: publishedInput,
    };

    try {
      const url = editingPost
        ? `/api/admin/posts/${editingPost.id}`
        : "/api/admin/posts";
      const method = editingPost ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setModalError(data.error || "บันทึกบทความไม่สำเร็จ");
        return;
      }

      closeModal();
      await fetchPosts();
      showToast(editingPost ? "แก้ไขบทความเรียบร้อย" : "สร้างบทความใหม่เรียบร้อย");
    } catch {
      setModalError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublished = async (post: Post) => {
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      });
      if (res.ok) {
        await fetchPosts();
        showToast(post.published ? "ซ่อนบทความแล้ว" : "เผยแพร่บทความแล้ว");
      } else {
        showToast("เปลี่ยนสถานะบทความไม่สำเร็จ", "error");
      }
    } catch {
      showToast("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDeletingPostId(null);
        await fetchPosts();
        showToast("ลบบทความเรียบร้อย");
      } else {
        showToast("ลบบทความไม่สำเร็จ", "error");
      }
    } catch {
      showToast("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ", "error");
    }
  };

  const filteredPosts = posts.filter((p) => {
    const matchesStatus =
      filterStatus === "ALL" ||
      (filterStatus === "PUBLISHED" && p.published) ||
      (filterStatus === "DRAFT" && !p.published);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <AdminNav />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-xl text-xs sm:text-sm font-medium animate-scale-up border ${
            toast.type === "error"
              ? "bg-red-600 text-white border-red-700"
              : "bg-gray-900 text-white border-gray-800"
          }`}
        >
          {toast.type === "error" ? "⚠️ " : "✓ "}
          {toast.text}
        </div>
      )}

      <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[var(--sheet)] p-6 rounded-2xl shadow-xs border border-[var(--rule)]">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span>📝</span>
              <span>จัดการบทความ &amp; เทคนิค</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              เขียนบทความแนะนำเทคนิค Word, Excel, SPSS เพื่อช่วยดึงลูกค้าจาก Google SEO
            </p>
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Link
              href="/blog"
              target="_blank"
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium transition"
            >
              🌐 ดูหน้า Blog ↗
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-xl transition text-sm shadow-sm flex-1 sm:flex-none"
            >
              + เขียนบทความใหม่
            </button>
          </div>
        </header>

        {/* Filter & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "ALL" as const, label: `ทั้งหมด (${posts.length})` },
              {
                key: "PUBLISHED" as const,
                label: `เผยแพร่แล้ว (${posts.filter((p) => p.published).length})`,
              },
              {
                key: "DRAFT" as const,
                label: `แบบร่าง (${posts.filter((p) => !p.published).length})`,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterStatus(tab.key)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                  filterStatus === tab.key
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อบทความ หรือ slug..."
            className="border border-gray-200 rounded-xl px-3.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-400 outline-none w-full sm:w-64"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl shadow-xs border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="p-16 text-center text-gray-400">
              <p className="text-3xl animate-bounce mb-2">⏳</p>
              <p className="text-xs">กำลังโหลดบทความ...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <p className="text-5xl mb-2">📝</p>
              <p className="text-gray-700 font-bold text-base">
                {posts.length === 0 ? "ยังไม่มีบทความในระบบ" : "ไม่พบบทความที่ค้นหา"}
              </p>
              <p className="text-gray-400 text-xs">
                กดปุ่ม &ldquo;+ เขียนบทความใหม่&rdquo; เพื่อเริ่มสร้างคอนเทนต์แรกของคุณ
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">หน้าปก</th>
                    <th className="px-5 py-3.5">หัวข้อบทความ</th>
                    <th className="px-5 py-3.5">Slug URL</th>
                    <th className="px-5 py-3.5">สถานะ</th>
                    <th className="px-5 py-3.5">วันที่สร้าง</th>
                    <th className="px-5 py-3.5 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50/70 transition">
                      <td className="px-5 py-3.5">
                        {post.coverImage ? (
                          <div className="w-16 h-11 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={post.coverImage}
                              alt={post.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-11 rounded-lg bg-blue-50 flex items-center justify-center text-lg border border-blue-100">
                            📄
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800 max-w-sm">
                        <span className="line-clamp-1">{post.title}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-mono text-gray-500">
                        /blog/{post.slug}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(post)}
                          title="คลิกเพื่อสลับสถานะเผยแพร่/ซ่อน"
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                            post.published
                              ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                        >
                          {post.published ? "✓ เผยแพร่" : "ซ่อน (แบบร่าง)"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(post.createdAt).toLocaleDateString("th-TH")}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(post)}
                            className="text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingPostId(post.id)}
                            className="text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                          >
                            🗑️ ลบ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create/Edit Blog Post */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-up">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-800">
                {editingPost ? "✏️ แก้ไขบทความ" : "📝 เขียนบทความใหม่"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-xl w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5">
              {isLoadingPostDetail ? (
                <div className="py-16 text-center text-gray-400 text-sm">
                  ⏳ กำลังโหลดเนื้อหาบทความ...
                </div>
              ) : (
                <form id="blog-form" onSubmit={handleSave} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      หัวข้อบทความ *
                    </label>
                    <input
                      required
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="เช่น: วิธีจัดสารบัญอัตโนมัติใน Word ให้เป๊ะภายใน 3 นาที"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Slug URL (ภาษาอังกฤษ/ตัวเลข ไม่มีเว้นวรรค) *
                    </label>
                    <input
                      required
                      type="text"
                      value={slugInput}
                      onChange={(e) => setSlugInput(e.target.value)}
                      placeholder="เช่น: word-auto-toc-guide"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm font-mono focus:ring-2 focus:ring-blue-400 outline-none"
                    />
                  </div>

                  {/* Cover Image */}
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/80 space-y-2.5">
                    <label className="block text-xs font-bold text-gray-700">
                      รูปปกบทความ (ไม่บังคับ)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <label className="cursor-pointer bg-white hover:bg-gray-50 border border-gray-300 rounded-xl px-4 py-2 text-xs font-medium text-gray-700 text-center shrink-0">
                        📁 เลือกรูปจากเครื่อง
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleCoverUpload}
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="หรือวาง URL รูปปก..."
                        value={coverImageInput}
                        onChange={(e) => setCoverImageInput(e.target.value)}
                        className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-400"
                      />
                      {coverImageInput && (
                        <button
                          type="button"
                          onClick={() => setCoverImageInput("")}
                          className="px-3 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-medium hover:bg-red-100"
                        >
                          ลบรูป
                        </button>
                      )}
                    </div>
                    {coverImageInput && (
                      <div className="aspect-video max-h-40 rounded-xl overflow-hidden border border-gray-200 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverImageInput}
                          alt="cover preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      เนื้อหาบทความ *
                    </label>
                    <textarea
                      required
                      rows={8}
                      value={contentInput}
                      onChange={(e) => setContentInput(e.target.value)}
                      placeholder="เขียนเนื้อหาบทความหรือเทคนิคต่างๆ..."
                      className="w-full border border-gray-200 rounded-xl p-4 text-sm leading-relaxed focus:ring-2 focus:ring-blue-400 outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id="blog-published"
                      type="checkbox"
                      checked={publishedInput}
                      onChange={(e) => setPublishedInput(e.target.checked)}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <label htmlFor="blog-published" className="text-sm text-gray-700 font-medium">
                      เผยแพร่ทันที (แสดงบนหน้า Blog)
                    </label>
                  </div>

                  {modalError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl p-3">
                      ⚠️ {modalError}
                    </div>
                  )}
                </form>
              )}
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                form="blog-form"
                disabled={isSaving || isLoadingPostDetail}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition shadow-sm"
              >
                {isSaving ? "กำลังบันทึก..." : editingPost ? "บันทึกการแก้ไข" : "เผยแพร่บทความ"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingPostId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="font-bold text-gray-900 text-base">ยืนยันการลบบทความ?</h3>
            <p className="text-xs text-gray-500">
              เมื่อลบแล้วจะไม่สามารถกู้คืนบทความนี้ได้
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingPostId(null)}
                className="px-4 py-2 text-xs font-medium bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingPostId)}
                className="px-4 py-2 text-xs font-medium bg-red-600 text-white rounded-xl hover:bg-red-700"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
