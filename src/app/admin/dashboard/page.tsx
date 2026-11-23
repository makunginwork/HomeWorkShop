"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import type {
  OrderWithCustomer,
  OrderStatus,
  CreateOrderPayload,
  UpdateOrderPayload,
} from "@/types";

// ============================================================
// Helper: แปลงสถานะ enum เป็นภาษาไทย + สี Badge
// ============================================================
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

// ============================================================
// Main Component
// ============================================================
export default function AdminDashboard() {
  const [orders, setOrders] = useState<OrderWithCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State: Popup แก้ไข
  const [editingOrder, setEditingOrder] = useState<OrderWithCustomer | null>(
    null,
  );
  const [updateError, setUpdateError] = useState("");

  // State: Modal ยืนยันลบ
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ============================================================
  // Fetch
  // ============================================================
  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrders(data);
    } catch {
      console.error("Failed to fetch orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ============================================================
  // สร้างออเดอร์ใหม่
  // ============================================================
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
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
        alert(`เกิดข้อผิดพลาด: ${data.error || "ไม่สามารถสร้างออเดอร์ได้"}`);
        return;
      }

      const created = await res.json();
      e.currentTarget.reset();
      await fetchOrders();

      if (created.orderCode) {
        alert(
          `สร้างออเดอร์สำเร็จ! 🎉\nรหัสติดตามงานคือ: ${created.orderCode}\n(คุณสามารถกดปุ่ม 📋 คัดลอกข้อความเพื่อส่งให้ลูกค้าใน LINE ได้ทันที)`
        );
      }
    } catch {
      alert("เกิดข้อผิดพลาด: ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  };

  // ============================================================
  // คัดลอกข้อความแจ้งลูกค้า
  // ============================================================
  const copyLineMessage = (order: OrderWithCustomer) => {
    const code = order.orderCode || order.id.slice(0, 8);
    const siteUrl = window.location.origin;
    const text = `สวัสดีครับคุณ ${order.customer.displayName} 🙏\nร้าน James Workspace ได้บันทึกคิวงานของคุณเรียบร้อยแล้วครับ\n\n📝 ชื่องาน: ${order.title}\n🔑 รหัสติดตามงาน: ${code}\n🌐 ตรวจสอบสถานะงานได้ที่: ${siteUrl}/client\n\nขอบคุณที่ไว้วางใจใช้บริการครับ 😊`;
    navigator.clipboard.writeText(text);
    alert(`คัดลอกข้อความสำหรับส่งให้ลูกค้าทาง LINE เรียบร้อย:\n\n${text}`);
  };

  // ============================================================
  // แก้ไขออเดอร์ (status + fileLink + dueDate)
  // ============================================================
  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingOrder) return;
    setUpdateError("");

    const formData = new FormData(e.currentTarget);
    const dueDateVal = formData.get("dueDate") as string;
    const payload: UpdateOrderPayload = {
      status: formData.get("status") as OrderStatus,
      fileLink: formData.get("fileLink") as string,
      dueDate: dueDateVal || null,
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
    } catch {
      setUpdateError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  };

  // ============================================================
  // ลบออเดอร์
  // ============================================================
  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        alert("ไม่สามารถลบออเดอร์ได้");
        return;
      }
      setDeletingId(null);
      await fetchOrders();
    } catch {
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  // Summary Metrics
  const pendingCount = orders.filter((o) => o.status === "PENDING_DEPOSIT").length;
  const inProgressCount = orders.filter((o) => o.status === "IN_PROGRESS").length;
  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;

  return (
    <div className="min-h-screen bg-gray-50/70 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-xs border border-gray-100">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span>📋</span>
              <span>ระบบจัดการคิวงาน (Admin Dashboard)</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              สร้างคิวงานใหม่ อัปเดตสถานะงาน และส่งรหัสติดตามให้ลูกค้าเช็คผ่านหน้าเว็บ
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/portfolio"
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium transition"
            >
              📸 จัดการผลงาน
            </Link>
            <Link
              href="/client"
              target="_blank"
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 rounded-xl text-sm font-medium transition"
            >
              🌐 หน้าเช็คงานลูกค้า ↗
            </Link>
          </div>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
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
                  เบอร์โทรศัพท์ (ถ้ามี)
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
          <div className="bg-white p-6 rounded-3xl shadow-xs border border-gray-100 lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-800">
                📋 รายการคิวงานทั้งหมด ({orders.length})
              </h2>
            </div>

            {isLoading ? (
              <div className="py-16 text-center text-gray-400">
                <p className="animate-bounce text-2xl mb-2">⏳</p>
                <p className="text-xs">กำลังโหลดข้อมูลออเดอร์...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-16 text-center text-gray-400">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-sm font-medium text-gray-600">ยังไม่มีคิวงานในระบบ</p>
                <p className="text-xs text-gray-400 mt-1">กรอกฟอร์มทางซ้ายเพื่อเริ่มสร้างคิวงานใหม่</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wide">
                    <tr>
                      <th className="px-4 py-3">รหัสงาน</th>
                      <th className="px-4 py-3">ลูกค้า</th>
                      <th className="px-4 py-3">ชื่องาน</th>
                      <th className="px-4 py-3">สถานะ</th>
                      <th className="px-4 py-3">กำหนดส่ง</th>
                      <th className="px-4 py-3">ไฟล์งาน</th>
                      <th className="px-4 py-3 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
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
                        <td className="px-4 py-3 text-gray-600 max-w-xs truncate">
                          {order.title}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {order.dueDate ? (
                            <span className="text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded">
                              {new Date(order.dueDate).toLocaleDateString("th-TH")}
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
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
                            {/* ปุ่มคัดลอกข้อความแจ้งลูกค้า */}
                            <button
                              type="button"
                              onClick={() => copyLineMessage(order)}
                              title="คัดลอกข้อความพร้อมรหัสงานเพื่อส่งให้ลูกค้าใน LINE"
                              className="text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                            >
                              <span>📋</span>
                              <span>แจ้งลูกค้า</span>
                            </button>
                            {/* ปุ่มแก้ไข */}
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
                            {/* ปุ่มลบ */}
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
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-800 text-base">
                  ✏️ อัปเดตสถานะงาน: {editingOrder.orderCode || editingOrder.id.slice(0, 8)}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  ลูกค้า: {editingOrder.customer.displayName}
                </p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3 text-sm">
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
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  กำหนดส่ง
                </label>
                <input
                  name="dueDate"
                  type="datetime-local"
                  defaultValue={
                    editingOrder.dueDate
                      ? new Date(editingOrder.dueDate).toISOString().slice(0, 16)
                      : ""
                  }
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
                  className="px-5 py-2 bg-blue-600 text-white text-xs rounded-xl hover:bg-blue-700 font-medium transition shadow-sm"
                >
                  บันทึกการเปลี่ยนแปลง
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
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-gray-100 text-gray-600 text-xs rounded-xl hover:bg-gray-200 font-medium transition"
              >
                ยกเลิก
              </button>
              <button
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
