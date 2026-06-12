"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type MenuItem = {
  id: string; name: string; description?: string;
  price: number; available: boolean; imageUrl?: string;
  ingredients: string[]; categoryId: string;
};
type Category = { id: string; name: string; items: MenuItem[] };

const emptyForm = {
  name: "", description: "", price: "", imageUrl: "",
  ingredients: "", categoryId: "", available: true,
};

export default function MenuManagementClient({ categories: init }: { categories: Category[] }) {
  const [categories, setCategories] = useState(init);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showCatForm, setShowCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [loading, setLoading] = useState(false);

  const openAdd = () => { setForm(emptyForm); setEditItem(null); setShowForm(true); };
  const openEdit = (item: MenuItem) => {
    setForm({
      name: item.name,
      description: item.description || "",
      price: item.price.toString(),
      imageUrl: item.imageUrl || "",
      ingredients: item.ingredients.join(", "),
      categoryId: item.categoryId,available: item.available as any,
    });
    setEditItem(item);
    setShowForm(true);
  };

  const saveItem = async () => {
    setLoading(true);
    const body = {
      ...(editItem ? { id: editItem.id } : {}),
      name: form.name,
      description: form.description,
      price: parseInt(form.price),
      imageUrl: form.imageUrl,
      ingredients: form.ingredients.split(",").map((s) => s.trim()).filter(Boolean),
      categoryId: form.categoryId,
      available: form.available,
    };
    const res = await fetch("/api/menu", {
      method: editItem ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast.success(editItem ? "آیتم ویرایش شد" : "آیتم اضافه شد");
      setShowForm(false);
      // Refresh
      const cats = await (await fetch("/api/menu/categories")).json();
      setCategories(cats);
    } else toast.error("خطا در ذخیره");
    setLoading(false);
  };

  const toggleAvailable = async (item: MenuItem) => {
    await fetch("/api/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, available: !item.available }),
    });setCategories((prev) =>
      prev.map((c) => ({
        ...c,
        items: c.items.map((i) =>
          i.id === item.id ? { ...i, available: !i.available } : i
        ),
      }))
    );
  };

  const deleteItem = async (id: string) => {
    if (!confirm("حذف شود؟")) return;
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    setCategories((prev) =>
      prev.map((c) => ({ ...c, items: c.items.filter((i) => i.id !== id) }))
    );
    toast.success("آیتم حذف شد");
  };

  const addCategory = async () => {
    if (!newCatName.trim()) return;
    const res = await fetch("/api/menu/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName }),
    });
    if (res.ok) {
      const cat = await res.json();
      setCategories((prev) => [...prev, { ...cat, items: [] }]);
      setNewCatName("");
      setShowCatForm(false);toast.success("دسته‌بندی اضافه شد");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">مدیریت منو</h1>
          <p className="text-white/30 text-sm mt-1">
            {categories.reduce((s, c) => s + c.items.length, 0)} آیتم در{" "}
            {categories.length} دسته‌بندی
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCatForm(!showCatForm)}
            className="flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-white/60 hover:text-white border border-white/10 hover:border-white/20 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            دسته‌بندی
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 gold-gradient text-black font-bold rounded-xl hover:opacity-90 transition-all text-sm shadow-lg shadow-gold-500/20"
          >
            <Plus className="w-4 h-4" />
            آیتم جدید
          </button>
        </div>
      </div>

      {/* Add Category inline form */}
      {showCatForm && (
        <div className="glass rounded-2xl p-4 flex gap-3 animate-slide-up">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="نام دسته‌بندی..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-gold-400/50 text-sm"
          />
          <button
            onClick={addCategory}
            className="px-4 py-2.5 bg-green-500/20 border border-green-500/30 text-green-300 rounded-xl hover:bg-green-500/30 transition-all"
          >
            <Check className="w-4 h-4" />
          </button><button
            onClick={() => setShowCatForm(false)}
            className="px-4 py-2.5 glass border border-white/10 text-white/40 rounded-xl hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Categories */}
      {categories.map((cat) => (
        <section key={cat.id}>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-white">{cat.name}</h2>
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-white/20 text-xs">{cat.items.length} آیتم</span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {cat.items.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "glass rounded-2xl p-4 flex items-center gap-4 border transition-all",
                  item.available ? "border-white/5" : "border-white/5 opacity-50"
                )}
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{item.name}</p>
                  <p className="text-gold-400 text-sm font-medium mt-0.5">
                    {item.price.toLocaleString()} تومان
                  </p>{item.ingredients?.length > 0 && (
                    <p className="text-white/30 text-xs mt-1 truncate">
                      {item.ingredients.join(" · ")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => toggleAvailable(item)}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      item.available
                        ? "text-green-400 hover:bg-green-500/10"
                        : "text-white/20 hover:bg-white/5"
                    )}
                    title={item.available ? "موجود" : "ناموجود"}
                  >
                    {item.available
                      ? <ToggleRight className="w-5 h-5" />
                      : <ToggleLeft className="w-5 h-5" />
                    }
                  </button>
                  <button
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-xl text-white/30 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-2 rounded-xl text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass rounded-3xl p-6 w-full max-w-md space-y-4 animate-slide-up border border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editItem ? "ویرایش آیتم" : "آیتم جدید"}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {[
              { key: "name", label: "نام", type: "text", placeholder: "مثال: لاته" },
              { key: "description", label: "توضیحات", type: "text", placeholder: "اختیاری" },
              { key: "price", label: "قیمت (تومان)", type: "number", placeholder: "۵۰۰۰۰" },
              { key: "imageUrl", label: "لینک تصویر", type: "url", placeholder: "https://..." },
              { key: "ingredients", label: "ترکیبات (با کاما جدا کن)", type: "text", placeholder: "شیر، قهوه، شکر" },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key} className="space-y-1.5">
                <label className="text-xs text-white/40">{label}</label>
                <input
                  type={type}
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-gold-400/50 text-sm transition-all"
                />
              </div>
            ))}

            <div className="space-y-1.5">
              <label className="text-xs text-white/40">دسته‌بندی</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold-400/50 text-sm"
              >
                <option value="">انتخاب دسته‌بندی</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#1a1a1a]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={saveItem}
              disabled={loading || !form.name || !form.price || !form.categoryId}
              className="w-full gold-gradient text-black font-bold py-3 rounded-xl hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? "در حال ذخیره..." : editItem ? "ذخیره تغییرات" : "افزودن آیتم"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
