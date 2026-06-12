"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Clock, ChefHat, CheckCircle2, XCircle, RefreshCw, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";

type Order = {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  table: { number: number };
  items: { id: string; quantity: number; price: number; menuItem: { name: string } }[];
};

const STATUS_CONFIG = {
  PENDING: {
    label: "در انتظار",
    icon: Clock,
    card: "border-yellow-500/20 bg-yellow-500/5",
    badge: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  },
  PREPARING: {
    label: "در حال آماده‌سازی",
    icon: ChefHat,
    card: "border-blue-500/20 bg-blue-500/5",
    badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
};

function timeAgo(date: string) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (diff < 1) return "همین الان";
  return `${diff} دقیقه پیش`;
}

export default function DashboardClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [updating, setUpdating] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchOrders = async () => {
    const res = await fetch("/api/orders?active=true");
    if (res.ok) {
      setOrders(await res.json());setLastRefresh(new Date());
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      if (status === "DONE") toast.success("سفارش تحویل داده شد ✓");
      if (status === "CANCELLED") toast.error("سفارش لغو شد");
      if (status === "PREPARING") toast.success("شروع آماده‌سازی");
      setOrders((prev) =>
        ["DONE", "CANCELLED"].includes(status)
          ? prev.filter((o) => o.id !== id)
          : prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
    }
    setUpdating(null);
  };

  const pending = orders.filter((o) => o.status === "PENDING");
  const preparing = orders.filter((o) => o.status === "PREPARING");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">سفارشات فعال</h1>
          <p className="text-white/30 text-sm mt-1">
            آخرین به‌روزرسانی: {lastRefresh.toLocaleTimeString("fa-IR")}
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-white/50 hover:text-white transition-all text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          به‌روزرسانی
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/15 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-white/40 text-sm">در انتظار</p>
              <p className="text-2xl font-bold text-white">{pending.length}</p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/15 rounded-xl flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-white/40 text-sm">در حال آماده‌سازی</p>
              <p className="text-2xl font-bold text-white">{preparing.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {orders.length === 0 && (
        <div className="glass rounded-3xl p-16 text-center">
          <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-5">
            <Utensils className="w-10 h-10 text-white/20" />
          </div>
          <p className="text-white/50 text-lg font-medium">سفارش فعالی وجود ندارد</p>
          <p className="text-white/20 text-sm mt-1">سفارشات جدید اینجا نمایش داده می‌شوند</p>
        </div>
      )}

      {/* Orders Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => {
          const cfg = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG];
          const Icon = cfg.icon;
          const isUpdating = updating === order.id;

          return (
            <div
              key={order.id}
              className={cn(
                "rounded-3xl border p-5 space-y-4 transition-all animate-slide-up",
                cfg.card
              )}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-2xl font-bold text-white">
                    میز {order.table.number}
                  </span>
                  <p className="text-white/30 text-xs mt-1">{timeAgo(order.createdAt)}</p>
                </div>
                <span className={cn("flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border font-medium", cfg.badge)}><Icon className="w-3 h-3" />
                  {cfg.label}
                </span>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-white/10 rounded-md flex items-center justify-center text-xs text-white font-bold">
                        {item.quantity}
                      </span>
                      <span className="text-white/80">{item.menuItem.name}</span>
                    </div>
                    <span className="text-white/40 text-xs">
                      {(item.price * item.quantity).toLocaleString()} ت
                    </span>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t border-white/10 pt-3 flex justify-between items-center">
                <span className="text-white/40 text-sm">جمع کل</span>
                <span className="text-gold-400 font-bold text-lg">
                  {order.total.toLocaleString()} ت
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {order.status === "PENDING" && (
                  <button
                    onClick={() => updateStatus(order.id, "PREPARING")}
                    disabled={isUpdating}
                    className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
                  >
                    <ChefHat className="w-4 h-4" />
                    شروع آماده‌سازی
                  </button>
                )}
                <button
                  onClick={() => updateStatus(order.id, "DONE")}
                  disabled={isUpdating}
                  className="flex-1 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-300 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  تحویل داده شد
                </button>
                <button
                  onClick={() => updateStatus(order.id, "CANCELLED")}
                  disabled={isUpdating}
                  className="w-11 bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 text-white/30 hover:text-red-400 rounded-xl transition-all flex items-center justify-center"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
