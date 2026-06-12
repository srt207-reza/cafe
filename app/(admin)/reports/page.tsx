"use client";

import { useState } from "react";
import { BarChart3, TrendingUp, ShoppingBag, Ban } from "lucide-react";

const STATUS_MAP: Record<string, string> = {PENDING: "در انتظار",
  PREPARING: "در حال آماده‌سازی",
  DONE: "تحویل داده شد",
  CANCELLED: "لغو شد",
};

export default function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    const res = await fetch(`/api/orders?${p}`);
    setOrders(await res.json());
    setLoading(false);setSearched(true);
  };

  const done = orders.filter((o) => o.status === "DONE");
  const cancelled = orders.filter((o) => o.status === "CANCELLED");
  const revenue = done.reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-8"><div>
        <h1 className="text-2xl font-bold text-white">گزارشات مالی</h1>
        <p className="text-white/30 text-sm mt-1">تحلیل سفارشات و درآمد</p>
      </div>

      {/* Filters */}
      <div className="glass rounded-3xl p-6 space-y-4">
        <p className="text-sm font-medium text-white/50">فیلتر سفارشات</p>
        <div className="flex flex-wrap gap-4">
          {[
            { label: "از تاریخ", value: from, onChange: setFrom },
            { label: "تا تاریخ", value: to, onChange: setTo },
          ].map(({ label, value, onChange }) => (
            <div key={label} className="space-y-1.5">
              <label className="text-xs text-white/30">{label}</label>
              <input
                type="date"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400/50 [color-scheme:dark]"
              />
            </div>
          ))}<div className="space-y-1.5">
            <label className="text-xs text-white/30">وضعیت</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-gold-400/50"
            >
              <option value="" className="bg-[#1a1a1a]">همه</option>
              {Object.entries(STATUS_MAP).map(([v, l]) => (
                <option key={v} value={v} className="bg-[#1a1a1a]">{l}</option>
              ))}
            </select>
          </div>
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="self-end gold-gradient text-black font-bold px-8 py-2.5 rounded-xl hover:opacity-90 transition-all disabled:opacity-50 text-sm shadow-lg shadow-gold-500/20"
          >
            {loading ? "..." : "نمایش گزارش"}
          </button>
        </div>
      </div>

      {/* Stats */}
      {searched && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
            {[
              { icon: ShoppingBag, label: "کل سفارشات", value: orders.length, color: "text-white" },
              { icon: TrendingUp, label: "درآمد کل", value: `${revenue.toLocaleString()} ت`, color: "text-gold-400" },
              { icon: BarChart3, label: "تحویل داده شده", value: done.length, color: "text-green-400" },
              { icon: Ban, label: "لغو شده", value: cancelled.length, color: "text-red-400" },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="glass rounded-2xl p-5">
                <Icon className={`w-5 h-5 ${color} mb-3`} />
                <p className="text-white/40 text-xs">{label}</p>
                <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Table */}
          {orders.length > 0 && (
            <div className="glass rounded-3xl overflow-hidden animate-fade-in">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    {["میز", "آیتم‌ها", "جمع", "وضعیت", "زمان"].map((h) => (
                      <th key={h} className="px-5 py-4 text-right text-white/30 font-medium text-xs">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-white/2 transition-colors">
                      <td className="px-5 py-4 text-white font-medium">میز {o.table.number}</td>
                      <td className="px-5 py-4 text-white/50 text-xs max-w-xs truncate">
                        {o.items.map((i: any) => `${i.menuItem.name}×${i.quantity}`).join("، ")}
                      </td>
                      <td className="px-5 py-4 text-gold-400 font-semibold">
                        {o.total.toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full ${
                          o.status === "DONE" ? "bg-green-500/15 text-green-300" :
                          o.status === "CANCELLED" ? "bg-red-500/15 text-red-300" :
                          o.status === "PREPARING" ? "bg-blue-500/15 text-blue-300" :
                          "bg-yellow-500/15 text-yellow-300"
                        }`}>
                          {STATUS_MAP[o.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-white/30 text-xs">
                        {new Date(o.createdAt).toLocaleString("fa-IR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
