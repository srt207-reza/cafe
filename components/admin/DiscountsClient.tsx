"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Percent, Plus, Sparkles, Trash2, Ticket } from "lucide-react";
import { motion } from "framer-motion";

interface Discount {
  id: string;
  name: string;
  percentage: number | null;
  amount: number | null;
  createdAt: string;
}

export default function DiscountsClient() {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<"percentage" | "amount">("percentage");
  const [percentage, setPercentage] = useState(0);
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(true);

  const activeCount = useMemo(() => discounts.length, [discounts]);

  const fetchDiscounts = async () => {
    try {
      const res = await fetch("/api/discounts");
      const data = await res.json().catch(() => null);
      if (res.ok && Array.isArray(data)) {
        setDiscounts(data);
      } else if (!res.ok) {
        toast.error(data?.error || "خطا در دریافت تخفیف‌ها");
      }
    } catch (error) {
      console.error("FETCH DISCOUNTS ERROR:", error);
      toast.error("ارتباط با API تخفیف برقرار نشد");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return toast.error("نام تخفیف را وارد کنید");
    if (type === "percentage" && (percentage < 0 || percentage > 100 || Number.isNaN(percentage))) {
      return toast.error("درصد تخفیف باید بین ۰ تا ۱۰۰ باشد");
    }
    if (type === "amount" && (amount < 0 || Number.isNaN(amount))) {
      return toast.error("مبلغ تخفیف باید عددی مثبت باشد");
    }

    setLoading(true);
    try {
      const payload = type === "percentage"
        ? { name: name.trim(), percentage }
        : { name: name.trim(), amount };

      const res = await fetch("/api/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);

      if (res.ok) {
        toast.success("تخفیف ایجاد شد");
        setName("");
        setPercentage(0);
        setAmount(0);
        setType("percentage");
        await fetchDiscounts();
      } else {
        toast.error(data?.error || "خطا در ایجاد تخفیف");
      }
    } catch (error) {
      console.error("CREATE DISCOUNT ERROR:", error);
      toast.error("ارتباط با API تخفیف برقرار نشد");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این تخفیف اطمینان دارید؟")) return;

    try {
      const res = await fetch(`/api/discounts/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);

      if (res.ok) {
        toast.success("تخفیف حذف شد");
        await fetchDiscounts();
      } else {
        toast.error(data?.error || "خطا در حذف تخفیف");
      }
    } catch (error) {
      console.error("DELETE DISCOUNT ERROR:", error);
      toast.error("ارتباط با API تخفیف برقرار نشد");
    }
  };

  return (
    <div className="relative space-y-6 md:space-y-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.12),transparent_60%)]" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            تخفیف درصدی و مبلغی
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">مدیریت تخفیف‌ها</h1>
            <p className="mt-2 text-sm text-white/50">{activeCount} تخفیف ثبت‌شده برای اعمال روی سفارش‌ها</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(18rem,24rem)_1fr]">
        <motion.form
          onSubmit={handleCreate}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_70px_rgba(0,0,0,0.2)] backdrop-blur-xl"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-400">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">ایجاد تخفیف جدید</h2>
              <p className="text-xs text-white/40">یکی از دو نوع را انتخاب کن</p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm text-white/60">نام تخفیف</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً افتتاحیه"
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none focus:border-gold-400/50"
              />
            </label>

            <div>
              <span className="mb-2 block text-sm text-white/60">نوع تخفیف</span>
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1.5">
                <button
                  type="button"
                  onClick={() => setType("percentage")}
                  className={`rounded-xl px-3 py-2 text-sm transition-all ${type === "percentage" ? "bg-gold-400 text-black" : "text-white/60 hover:bg-white/5"}`}
                >
                  درصدی
                </button>
                <button
                  type="button"
                  onClick={() => setType("amount")}
                  className={`rounded-xl px-3 py-2 text-sm transition-all ${type === "amount" ? "bg-gold-400 text-black" : "text-white/60 hover:bg-white/5"}`}
                >
                  مبلغی
                </button>
              </div>
            </div>

            {type === "percentage" ? (
              <label className="block">
                <span className="mb-1.5 block text-sm text-white/60">درصد تخفیف</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={percentage}
                  onChange={(e) => setPercentage(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-gold-400/50"
                />
              </label>
            ) : (
              <label className="block">
                <span className="mb-1.5 block text-sm text-white/60">مبلغ تخفیف</span>
                <input
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-gold-400/50"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gold-400 px-4 py-3 text-sm font-bold text-black transition-all hover:bg-gold-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Ticket className="h-4 w-4" />
              {loading ? "در حال ذخیره..." : "ثبت تخفیف"}
            </button>
          </div>
        </motion.form>

        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-4 shadow-[0_18px_70px_rgba(0,0,0,0.16)] backdrop-blur-xl">
          {loadingList ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/45">
              در حال دریافت تخفیف‌ها...
            </div>
          ) : discounts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/45">
              هنوز تخفیفی ثبت نشده است.
            </div>
          ) : (
            <div className="grid grid-cols-1 justify-items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {discounts.map((discount) => {
                const label = discount.percentage !== null && discount.percentage !== undefined
                  ? `${discount.percentage}%`
                  : `${(discount.amount ?? 0).toLocaleString()} تومان`;

                return (
                  <motion.div
                    key={discount.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group relative w-full max-w-[21rem] overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/20 p-4 transition-all hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-white">{discount.name}</p>
                        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-400/20 bg-gold-400/10 px-3 py-1 text-sm font-bold text-gold-300">
                          <Percent className="h-3.5 w-3.5" />
                          {label}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDelete(discount.id)}
                        className="rounded-2xl p-2 text-white/30 transition-all hover:bg-red-500/10 hover:text-red-300"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
