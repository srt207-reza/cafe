"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import { ShoppingCart, Plus, Minus, X, Coffee, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type CartItem = { id: string; name: string; price: number; quantity: number };

export default function CustomerMenu({ table, categories }: any) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(categories[0]?.id ?? "");

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const addToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing)
        return prev.map((c) => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
    toast.success(`${item.name} اضافه شد`, { icon: "✓", duration: 1500 });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => c.id === id ? { ...c, quantity: c.quantity + delta } : c)
        .filter((c) => c.quantity > 0)
    );
  };

  const submitOrder = async () => {
    if (!cart.length) return;
    setLoading(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableId: table.id, items: cart }),
    });
    setLoading(false);
    if (res.ok) {
      setCart([]);
      setCartOpen(false);
      setOrdered(true);
      setTimeout(() => setOrdered(false), 5000);
    } else {
      toast.error("خطا در ثبت سفارش");
    }
  };

  if (ordered) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
        <div className="text-center space-y-6 animate-fade-in">
          <div className="w-24 h-24 bg-green-500/15 rounded-full flex items-center justify-center mx-auto border border-green-500/30">
            <span className="text-5xl">✓</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">سفارش ثبت شد!</h2>
            <p className="text-white/40 mt-2">سفارش شما در حال آماده‌سازی است</p>
            <p className="text-white/20 text-sm mt-1">میز {table.number}</p>
          </div><button
            onClick={() => setOrdered(false)}
            className="px-8 py-3 gold-gradient text-black font-bold rounded-2xl hover:opacity-90 transition-all"
          >
            بازگشت به منو
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-white/5">
        <div className="max-w-2xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 gold-gradient rounded-xl flex items-center justify-center">
              <Coffee className="w-4 h-4 text-black" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">کافه</p>
              <p className="text-white/30 text-xs">میز {table.number}</p>
            </div>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all text-sm text-white"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">سبد خرید</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 w-5 h-5 gold-gradient text-black text-xs font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Category tabs */}
        <div className="max-w-2xl mx-auto px-5 pb-3 flex gap-2 overflow-x-auto scrollbar-none">
          {categories.map((cat: any) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "shrink-0 px-4 py-1.5 rounded-xl text-sm font-medium transition-all",
                activeCategory === cat.id
                  ? "gold-gradient text-black shadow-md shadow-gold-500/20"
                  : "text-white/40 hover:text-white bg-white/5"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      {/* Items */}
      <main className="max-w-2xl mx-auto px-5 py-6 pb-32 space-y-3">
        {categories
          .filter((c: any) => !activeCategory || c.id === activeCategory)
          .map((cat: any) => (
            <div key={cat.id} className="space-y-3">
              {cat.items.map((item: any) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "glass rounded-2xl p-4 flex gap-4 border transition-all",
                      inCart ? "border-gold-500/30" : "border-white/5"
                    )}
                  >
                    {item.imageUrl && (
                      <div className="relative w-20 h-20 shrink-0">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover rounded-xl"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white">{item.name}</h3>
                      {item.description && (
                        <p className="text-white/40 text-xs mt-0.5 line-clamp-2">{item.description}</p>
                      )}
                      {item.ingredients?.length > 0 && (
                        <p className="text-white/20 text-xs mt-1">
                          {item.ingredients.join(" · ")}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-gold-400 font-bold">
                          {item.price.toLocaleString()} ت
                        </span>
                        {inCart ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQty(item.id, -1)}
                              className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all"
                            >
                              <Minus className="w-3 h-3 text-white" />
                            </button>
                            <span className="text-white font-bold w-5 text-center text-sm">
                              {inCart.quantity}
                            </span>
                            <button
                              onClick={() => updateQty(item.id, 1)}
                              className="w-7 h-7 gold-gradient rounded-lg flex items-center justify-center hover:opacity-90 transition-all"
                            >
                              <Plus className="w-3 h-3 text-black" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            className="flex items-center gap-1.5 px-3 py-1.5 gold-gradient text-black text-xs font-bold rounded-xl hover:opacity-90 transition-all shadow-md shadow-gold-500/20"
                          >
                            <Plus className="w-3 h-3" />
                            افزودن
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
      </main>

      {/* Sticky Order Button */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-slide-up">
          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-3 px-8 py-4 gold-gradient text-black font-bold rounded-2xl shadow-2xl shadow-gold-500/30 hover:opacity-95 transition-all text-sm"
          >
            <ShoppingCart className="w-5 h-5" />
            مشاهده سبد ({cartCount} آیتم)
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end"
          onClick={(e) => e.target === e.currentTarget && setCartOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <div className="relative glass border-t border-white/10 rounded-t-3xl p-6 space-y-5 max-h-[80vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">سبد خرید</h3>
              <button
                onClick={() => setCartOpen(false)}
                className="w-8 h-8 bg-white/5 rounded-xl flex items-center justify-center text-white/40 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4">
                  <span className="text-white flex-1">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all"
                    >
                      <Minus className="w-3 h-3 text-white" />
                    </button>
                    <span className="text-white font-bold w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="w-7 h-7 gold-gradient rounded-lg flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3 text-black" />
                    </button>
                  </div>
                  <span className="text-gold-400 font-semibold text-sm w-24 text-left">
                    {(item.price * item.quantity).toLocaleString()} ت
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 flex justify-between items-center">
              <span className="text-white/50">جمع کل</span>
              <span className="text-gold-400 text-xl font-bold">{total.toLocaleString()} تومان</span>
            </div>

            <button
              onClick={submitOrder}
              disabled={loading}
              className="w-full gold-gradient text-black font-bold py-4 rounded-2xl hover:opacity-90 transition-all disabled:opacity-50 shadow-xl shadow-gold-500/20 text-base flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  در حال ثبت...
                </>
              ) : (
                "ثبت سفارش"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
