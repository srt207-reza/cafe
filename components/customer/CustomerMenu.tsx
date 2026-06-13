"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  Coffee,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Sparkles,
  Ticket,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type MenuItem = {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  ingredients?: string[];
};

type Category = {
  id: string;
  name: string;
  items: MenuItem[];
};

type Table = {
  id: string;
  number: number;
};

export default function CustomerMenu({
  table,
  categories,
}: {
  table: Table;
  categories: Category[];
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0]?.id ?? ""
  );

  const total = useMemo(
    () => cart.reduce((s, i) => s + i.price * i.quantity, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((s, i) => s + i.quantity, 0),
    [cart]
  );

  const visibleCategories = useMemo(() => {
    if (!activeCategory) return categories;
    return categories.filter((c) => c.id === activeCategory);
  }, [categories, activeCategory]);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);

      if (existing) {
        return prev.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }

      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
        },
      ];
    });

    toast.success(`${item.name} اضافه شد`, {
      icon: "✓",
      duration: 1400,
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const submitOrder = async () => {
    if (!cart.length || loading) return;

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId: table.id, items: cart }),
      });

      if (res.ok) {
        setCart([]);
        setCartOpen(false);
        setOrdered(true);
        toast.success("سفارش با موفقیت ثبت شد", { duration: 1800 });
        setTimeout(() => setOrdered(false), 5000);
      } else {
        toast.error("خطا در ثبت سفارش");
      }
    } catch {
      toast.error("خطا در ثبت سفارش");
    } finally {
      setLoading(false);
    }
  };

  if (ordered) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#090b10] px-6 py-10 text-white">
        {/* <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_60%)]" />
          <div className="absolute right-1/2 top-24 h-72 w-72 translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        </div> */}

        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-md items-center justify-center"
        >
          <div className="w-full rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-center shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.08, duration: 0.35 }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-emerald-500/20 bg-emerald-500/10"
            >
              <CheckCircle2 className="h-10 w-10 text-emerald-300" />
            </motion.div>

            <div className="mt-6 space-y-2">
              <h2 className="text-2xl font-black tracking-tight text-white">
                سفارش ثبت شد
              </h2>
              <p className="text-sm leading-6 text-white/55">
                سفارش شما با موفقیت ثبت شد و در حال آماده‌سازی است.
              </p>
              <p className="text-xs text-white/35">میز {table.number}</p>
            </div>

            <button
              onClick={() => setOrdered(false)}
              className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white/80 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.99]"
            >
              بازگشت به منو
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#090b10] text-white">
      <header className="sticky top-0 z-40 bg-[#090b10]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4 py-4 md:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                <Coffee className="h-4 w-4 text-white/85" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">کافه</p>
                <p className="text-xs text-white/45">میز {table.number}</p>
              </div>
            </div>

            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.99]"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">سبد خرید</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -left-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-white text-[11px] font-bold text-black">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-2xl px-4 py-2 text-sm font-medium transition-all",
                    active
                      ? "border border-white/15 bg-white/10 text-white"
                      : "border border-white/10 bg-white/5 text-white/55 hover:border-white/15 hover:bg-white/8 hover:text-white"
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-32 md:px-6">
        {/* <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl md:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60">
                <Sparkles className="h-3.5 w-3.5 text-white/70" />
                منوی میز {table.number}
              </div>

              <div>
                <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                  سفارش خود را انتخاب کنید
                </h1>
                <p className="mt-1 text-sm leading-6 text-white/50">
                  ظاهر کارت‌ها برای موبایل و دسکتاپ بهینه شده و تجربه‌ای آرام و تمیز
                  ارائه می‌دهد.
                </p>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3">
              <p className="text-xs text-white/40">آیتم‌های سبد</p>
              <p className="mt-1 text-2xl font-black text-white">{cartCount}</p>
            </div>
          </div>
        </motion.div> */}

        <div className="space-y-8">
          {visibleCategories.map((cat, catIndex) => (
            <motion.section
              key={cat.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: catIndex * 0.04 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold text-white md:text-xl">
                  {cat.name}
                </h2>
                <div className="h-px flex-1 bg-white/10" />
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/55">
                  {cat.items.length} آیتم
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {cat.items.map((item, itemIndex) => {
                  const inCart = cart.find((c) => c.id === item.id);

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 16, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.28, delay: itemIndex * 0.03 }}
                      whileHover={{ y: -3 }}
                      className={cn(
                        "group rounded-[1.9rem] border p-4 shadow-[0_18px_60px_rgba(0,0,0,0.22)] backdrop-blur-xl transition-all md:p-5",
                        inCart
                          ? "border-white/20 bg-white/[0.06]"
                          : "border-white/10 bg-white/[0.04] hover:border-white/15 hover:bg-white/[0.06]"
                      )}
                    >
                      <div className="flex gap-4">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 ring-1 ring-white/5">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-white/20">
                              <Coffee className="h-7 w-7" />
                            </div>
                          )}

                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="truncate text-base font-semibold text-white">
                                {item.name}
                              </h3>

                              {item.description && (
                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/42">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/55">
                              <Ticket className="h-3.5 w-3.5" />
                            </div>
                          </div>

                          {item.ingredients?.length ? (
                            <p className="mt-2 line-clamp-1 text-xs text-white/28">
                              {item.ingredients.join(" · ")}
                            </p>
                          ) : null}

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <span className="text-lg font-bold text-white">
                              {item.price.toLocaleString()} ت
                            </span>

                            {inCart ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => updateQty(item.id, -1)}
                                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-all hover:border-white/20 hover:bg-white/10 active:scale-[0.98]"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>

                                <span className="w-6 text-center text-sm font-bold text-white">
                                  {inCart.quantity}
                                </span>

                                <button
                                  onClick={() => updateQty(item.id, 1)}
                                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-all hover:border-white/20 hover:bg-white/10 active:scale-[0.98]"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => addToCart(item)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.99]"
                              >
                                <Plus className="h-3 w-3" />
                                افزودن
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          ))}
        </div>
      </main>

      <AnimatePresence>
        {cartCount > 0 && !cartOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2"
          >
            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white px-5 py-4 text-sm font-bold text-black shadow-[0_20px_60px_rgba(255,255,255,0.12)] transition-all hover:bg-white/95 active:scale-[0.99]"
            >
              <ShoppingCart className="h-5 w-5" />
              مشاهده سبد خرید
              <ChevronLeft className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setCartOpen(false)}
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 max-h-[88vh] overflow-y-auto rounded-t-[2rem] border-t border-white/10 bg-[#0c0f14]/95 p-5 shadow-[0_-24px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl md:p-6"
            >
              <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-white/15" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white">سبد خرید</h3>
                  <p className="mt-1 text-xs text-white/40">
                    {cartCount} آیتم در سبد شما
                  </p>
                </div>

                <button
                  onClick={() => setCartOpen(false)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/45 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {cart.length ? (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-white/35">
                          {item.price.toLocaleString()} تومان
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-all hover:border-white/20 hover:bg-white/10 active:scale-[0.98]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <span className="w-6 text-center text-sm font-bold text-white">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-all hover:border-white/20 hover:bg-white/10 active:scale-[0.98]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="w-24 shrink-0 text-left text-sm font-semibold text-white">
                        {(item.price * item.quantity).toLocaleString()} ت
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-8 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                      <ShoppingCart className="h-7 w-7 text-white/20" />
                    </div>
                    <p className="mt-4 text-sm text-white/50">
                      سبد خرید شما خالی است
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-sm text-white/45">جمع کل</span>
                <span className="text-xl font-black text-white">
                  {total.toLocaleString()} تومان
                </span>
              </div>

              <button
                onClick={submitOrder}
                disabled={loading || !cart.length}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white px-5 py-4 text-base font-bold text-black transition-all hover:bg-white/95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    در حال ثبت...
                  </>
                ) : (
                  "ثبت سفارش"
                )}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}