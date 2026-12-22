"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { BRAND } from "@/lib/brand";
import type {
  OrderWithCustomer,
  OrderStatus,
  CreateOrderPayload,
  UpdateOrderPayload,
} from "@/types";

function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, { label: string; className: string }> = {
    PENDING_DEPOSIT: {
      label: "รอมัดจำ",
      className: "bg-yellow-100 text-yellow-800",
    },
    IN_PROGRESS: {
      label: "กำลังดำเนินการ",
      className: "bg-blue-100 text-blue-800",
    },
    DELIVERED: {
      label: "ส่งมอบแล้ว",
      className: "bg-green-100 text-green-800",
    },
  };
  const { label, className } = map[status];
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}

// แปลง ISO String -> YYYY-MM-DDTHH:mm ตามเวลาท้องถิ่น (แก้บั๊กเวลาคลาดเคลื่อน 7 ชม.)
function toLocalDatetimeInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const offsetMs = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

function getDueBadge(dueDate?: string | null, status?: OrderStatus) {
  if (!dueDate) return <span className="text-gray-300">—</span>;
  const due = new Date(dueDate);
  const formatted = due.toLocaleString("th-TH", {
    dateStyle: "short",
    timeStyle: "short",
  });

  if (status === "DELIVERED") {
    return <span className="text-gray-500 text-xs">{formatted}</span>;
  }

  const diffHours = (due.getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-red-700 bg-red-50 border border-red-200 font-semibold text-xs px-2 py-0.5 rounded">
        🔥 เกินกำหนด ({formatted})
      </span>
    );
  }
  if (diffHours <= 24) {
    return (
      <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 border border-amber-200 font-semibold text-xs px-2 py-0.5 rounded">
        ⏰ ส่งใน 24 ชม. ({formatted})
      </span>
    );
  }
  return <span className="text-gray-700 text-xs font-medium">{formatted}</span>;
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<OrderWithCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [editingOrder, setEditingOrder] = useState<OrderWithCustomer | null>(null);
  const [updateError, setUpdateError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrders(data);
    } catch {
      showToast("ไม่สามารถโหลดข้อมูลออเดอร์ได้", "error");
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/orders");
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled) setOrders(data);
      } catch {
        if (!cancelled) showToast("ไม่สามารถโหลดข้อมูลออเดอร์ได้", "error");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload: CreateOrderPayload = {
      displayName: (formData.get("displayName") as string).trim(),
      phone: (formData.get("phone") as string)?.trim() || undefined,
      lineUid: (formData.get("lineUid") as string)?.trim() || undefined,
      title: (formData.get("title") as string).trim(),
      totalPrice: Number(formData.get("totalPrice")),
      dueDate: (formData.get("dueDate") as string) || null,
    };

    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "ไม่สามารถสร้างออเดอร์ได้", "error");
        return;
      }

      const created = await res.json();
      form.reset();
      await fetchOrders();

      showToast(
        created.orderCode
          ? `เปิดคิวงานสำเร็จ! รหัสติดตาม: ${created.orderCode}`
          : "เปิดคิวงานสำเร็จ!"
      );
    } catch {
      showToast("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้", "error");
    }
  };

  const copyLineMessage = async (order: OrderWithCustomer) => {
    const code = order.orderCode || order.id.slice(0, 8);
    const siteUrl = window.location.origin;
    const text = `สวัสดีครับคุณ ${order.customer.displayName} 🙏\nร้าน ${BRAND.name} ได้บันทึกคิวงานของคุณเรียบร้อยแล้วครับ\n\n📝 ชื่องาน: ${order.title}\n🔑 รหัสติดตามงาน: ${code}\n🌐 เช็คสถานะงานคลิกได้เลย: ${siteUrl}/client?code=${encodeURIComponent(code)}\n\nขอบคุณที่ไว้วางใจใช้บริการครับ 😊`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`คัดลอกข้อความ + ลิงก์งาน ${code} แล้ว ส่งให้ลูกค้าใน LINE ได้เลย!`);
    } catch {
      showToast("ไม่สามารถคัดลอกลงคลิปบอร์ดได้", "error");
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingOrder) return;
    setUpdateError("");
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const dueDateVal = formData.get("dueDate") as string;
    const payload: UpdateOrderPayload = {
      title: (formData.get("title") as string).trim(),
      totalPrice: Number(formData.get("totalPrice")),
      status: formData.get("status") as OrderStatus,
      fileLink: (formData.get("fileLink") as string).trim(),
      dueDate: dueDateVal || null,
      displayName: (formData.get("displayName") as string).trim(),
      phone: (formData.get("phone") as string)?.trim() || null,
    };

    try {
      const res = await fetch(`/api/admin/orders/${editingOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setUpdateError(data.error || "ไม่สามารถอัปเดตข้อมูลได้");
        return;
      }

      setEditingOrder(null);
      await fetchOrders();
      showToast("บันทึกการแก้ไขออเดอร์เรียบร้อย");
    } catch {
      setUpdateError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("ไม่สามารถลบออเดอร์ได้", "error");
        return;
      }
      setDeletingId(null);
      await fetchOrders();
      showToast("ลบออเดอร์ออกจากระบบแล้ว");
    } catch {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  const pendingCount = orders.filter((o) => o.status === "PENDING_DEPOSIT").length;
  const inProgressCount = orders.filter((o) => o.status === "IN_PROGRESS").length;
  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;
  const totalRevenue = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((acc, o) => acc + Number(o.totalPrice || 0), 0);

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (o.orderCode && o.orderCode.toLowerCase().includes(q)) ||
      o.title.toLowerCase().includes(q) ||
      o.customer.displayName.toLowerCase().includes(q) ||
      (o.customer.phone && o.customer.phone.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <AdminNav />

      {/* Toast Notification */}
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
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[var(--sheet)] p-6 rounded-2xl shadow-xs border border-[var(--rule)]">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span>📋</span>
              <span>ระบบจัดการคิวงาน</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              สร้างคิวงานใหม่ อัปเดตสถานะงาน และส่งลิงก์เช็คสถานะอัตโนมัติให้ลูกค้าทาง LINE
            </p>
          </div>
          <Link
            href="/client"
            target="_blank"
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 rounded-xl text-sm font-medium transition"
          >
            🌐 หน้าเช็คงานลูกค้า ↗
          </Link>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 font-medium">รอมัดจำ</p>
              <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingCount}</p>
            </div>
            <span className="text-3xl">⏳</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 font-medium">กำลังดำเนินการ</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{inProgressCount}</p>
            </div>
            <span className="text-3xl">⚡</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 font-medium">ส่งมอบสำเร็จ</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{deliveredCount}</p>
            </div>
            <span className="text-3xl">✅</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 font-medium">ยอดส่งมอบรวม</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                ฿{totalRevenue.toLocaleString()}
              </p>
            </div>
            <span className="text-3xl">💰</span>
          </div>
        </div>

        {/* Form + Table Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Create Order Form */}
          <div className="bg-white p-6 rounded-3xl shadow-xs border border-gray-100 lg:col-span-1 space-y-4">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-1.5">
              <span>+</span>
              <span>เปิดคิวงานใหม่</span>
            </h2>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  ชื่อลูกค้า *
                </label>
                <input
                  required
                  name="displayName"
                  type="text"
                  placeholder="เช่น คุณมายด์ จุฬาฯ"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  เบอร์โทรศัพท์ (ไม่บังคับ)
                </label>
                <input
                  name="phone"
                  type="tel"
                  placeholder="เช่น 0812345678"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  ชื่องาน / รายละเอียด *
                </label>
                <input
                  required
                  name="title"
                  type="text"
                  placeholder="เช่น รายงานเศรษฐศาสตร์ หรือ CVP Excel"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  ราคาค่าบริการ (บาท) *
                </label>
                <input
                  required
                  name="totalPrice"
                  type="number"
                  min="0"
                  placeholder="เช่น 1500"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  กำหนดส่งงาน (ไม่บังคับ)
                </label>
                <input
                  name="dueDate"
                  type="datetime-local"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition text-sm shadow-sm"
              >
                บันทึกคิวงาน
              </button>
            </form>
          </div>

          {/* Orders Table */}
          <div className="bg-white p-6 rounded-3xl shadow-xs border border-gray-100 lg:col-span-3 space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "ALL" as const, label: `ทั้งหมด (${orders.length})` },
                  { key: "PENDING_DEPOSIT" as const, label: `รอมัดจำ (${pendingCount})` },
                  { key: "IN_PROGRESS" as const, label: `กำลังทำ (${inProgressCount})` },
                  { key: "DELIVERED" as const, label: `ส่งแล้ว (${deliveredCount})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                      statusFilter === tab.key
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
                placeholder="ค้นหารหัส, ชื่อ, เบอร์, งาน..."
                className="border border-gray-200 rounded-xl px-3.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-400 outline-none w-full sm:w-56"
              />
            </div>

            {isLoading ? (
              <div className="py-16 text-center text-gray-400">
                <p className="animate-bounce text-2xl mb-2">⏳</p>
                <p className="text-xs">กำลังโหลดข้อมูลออเดอร์...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-16 text-center text-gray-400">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-sm font-medium text-gray-600">
                  {orders.length === 0
                    ? "ยังไม่มีคิวงานในระบบ"
                    : "ไม่พบคิวงานที่ตรงกับตัวกรอง"}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {orders.length === 0
                    ? "กรอกฟอร์มทางซ้ายเพื่อเริ่มสร้างคิวงานใหม่"
                    : "ลองเปลี่ยนตัวกรองสถานะหรือคำค้นหา"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wide">
                    <tr>
                      <th className="px-4 py-3">รหัสงาน</th>
                      <th className="px-4 py-3">ลูกค้า</th>
                      <th className="px-4 py-3">ชื่องาน / ราคา</th>
                      <th className="px-4 py-3">สถานะ</th>
                      <th className="px-4 py-3">กำหนดส่ง</th>
                      <th className="px-4 py-3">ไฟล์งาน</th>
                      <th className="px-4 py-3 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50/70 transition">
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg">
                            {order.orderCode || order.id.slice(0, 8)}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-gray-800">
                          {order.customer.displayName}
                          {order.customer.phone && (
                            <span className="block text-[11px] text-gray-400 font-mono font-normal">
                              📞 {order.customer.phone}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <span className="text-gray-800 font-medium block truncate">
                            {order.title}
                          </span>
                          <span className="text-xs text-gray-400">
                            ฿{Number(order.totalPrice).toLocaleString()}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3">
                          {getDueBadge(order.dueDate, order.status)}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {order.fileLink ? (
                            <a
                              href={order.fileLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline font-medium"
                            >
                              เปิดไฟล์ ↗
                            </a>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyLineMessage(order)}
                              title="คัดลอกข้อความพร้อมลิงก์เช็คงานเพื่อส่งให้ลูกค้าใน LINE"
                              className="text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                            >
                              <span>📋</span>
                              <span>แจ้งลูกค้า</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingOrder(order);
                                setUpdateError("");
                              }}
                              className="text-gray-700 bg-gray-100 hover:bg-gray-200 px-2.5 py-1.5 rounded-lg text-xs font-medium transition"
                            >
                              ✏️ แก้ไข
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(order.id)}
                              className="text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg text-xs font-medium transition"
                            >
                              🗑️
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
      </div>

      {/* Modal: Edit Order */}
      {editingOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-800 text-base">
                  ✏️ แก้ไขคิวงาน: {editingOrder.orderCode || editingOrder.id.slice(0, 8)}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  อัปเดตรายละเอียด สถานะ หรือข้อมูลลูกค้าได้ทั้งหมด
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    ชื่อลูกค้า *
                  </label>
                  <input
                    required
                    name="displayName"
                    type="text"
                    defaultValue={editingOrder.customer.displayName}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    defaultValue={editingOrder.customer.phone || ""}
                    placeholder="เช่น 0812345678"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  ชื่องาน *
                </label>
                <input
                  required
                  name="title"
                  type="text"
                  defaultValue={editingOrder.title}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    ราคา (บาท) *
                  </label>
                  <input
                    required
                    name="totalPrice"
                    type="number"
                    min="0"
                    defaultValue={Number(editingOrder.totalPrice)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    สถานะงาน
                  </label>
                  <select
                    name="status"
                    defaultValue={editingOrder.status}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                  >
                    <option value="PENDING_DEPOSIT">รอมัดจำ / ยืนยันคิว</option>
                    <option value="IN_PROGRESS">กำลังดำเนินการ</option>
                    <option value="DELIVERED">ส่งมอบงานเรียบร้อย</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  ลิงก์ไฟล์ส่งมอบ (Google Drive, Dropbox ฯลฯ)
                </label>
                <input
                  name="fileLink"
                  type="url"
                  defaultValue={editingOrder.fileLink || ""}
                  placeholder="https://drive.google.com/..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  🔒 ปุ่มดาวน์โหลดจะเปิดให้ลูกค้าเห็นเฉพาะเมื่อปรับสถานะเป็น &ldquo;ส่งมอบงานเรียบร้อย&rdquo;
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  กำหนดส่ง
                </label>
                <input
                  name="dueDate"
                  type="datetime-local"
                  defaultValue={toLocalDatetimeInput(editingOrder.dueDate)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              {updateError && (
                <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg">
                  ⚠️ {updateError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-600 text-xs rounded-xl hover:bg-gray-200 font-medium transition"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-blue-600 text-white text-xs rounded-xl hover:bg-blue-700 font-medium transition shadow-sm disabled:opacity-60"
                >
                  {isSubmitting ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Order Confirmation */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="font-bold text-gray-900 text-base">ยืนยันการลบคิวงาน?</h3>
            <p className="text-xs text-gray-500">
              เมื่อลบแล้วจะไม่สามารถกู้คืนข้อมูลออเดอร์นี้ได้
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-gray-100 text-gray-600 text-xs rounded-xl hover:bg-gray-200 font-medium transition"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 bg-red-600 text-white text-xs rounded-xl hover:bg-red-700 font-medium transition"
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
