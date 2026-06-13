"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  X,
  Check,
  Layers3,
  Image as ImageIcon,
  PackagePlus,
  UtensilsCrossed,
  ChevronLeft,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import DropdownSelect from "@/components/ui/dropdown-select";

type MenuItem = {
  id: string;
  name: string;
  description?: string;
  price: number;
  available: boolean;
  imageUrl?: string;
  ingredients: string[];
  categoryId: string;
};

type Category = { id: string; name: string; items: MenuItem[] };

type FormState = {
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  ingredients: string;
  categoryIds: string[];
  available: boolean;
};

const emptyForm: FormState = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  ingredients: "",
  categoryIds: [],
  available: true,
};

export default function MenuManagementClient({
  categories: init,
}: {
  categories: Category[];
}) {
  const [categories, setCategories] = useState(init);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [showCatForm, setShowCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [loading, setLoading] = useState(false);

  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        value: category.id,
        label: category.name,
        hint: `${category.items.length} آیتم`,
      })),
    [categories]
  );

  const totalItems = useMemo(
    () => categories.reduce((sum, category) => sum + category.items.length, 0),
    [categories]
  );

  const openAdd = () => {
    setForm(emptyForm);
    setEditItem(null);
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setForm({
      name: item.name,
      description: item.description || "",
      price: item.price.toString(),
      imageUrl: item.imageUrl || "",
      ingredients: item.ingredients.join(", "),
      categoryIds: [item.categoryId],
      available: item.available,
    });
    setEditItem(item);
    setShowForm(true);
  };

  const syncCategories = async () => {
    const fresh = await (await fetch("/api/menu/categories")).json();
    setCategories(fresh);
  };

  const saveItem = async () => {
    if (!form.name || !form.price || !form.categoryIds.length) return;

    setLoading(true);
    try {
      const payload = {
        ...(editItem ? { id: editItem.id } : {}),
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number.parseInt(form.price, 10),
        imageUrl: form.imageUrl.trim(),
        ingredients: form.ingredients
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean),
        categoryId: form.categoryIds[0],
        categoryIds: form.categoryIds,
        available: form.available,
      };

      const res = await fetch("/api/menu", {
        method: editItem ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        toast.error("خطا در ذخیره");
        return;
      }

      toast.success(editItem ? "آیتم ویرایش شد" : "آیتم اضافه شد");
      setShowForm(false);
      await syncCategories();
    } catch {
      toast.error("خطا در ذخیره");
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailable = async (item: MenuItem) => {
    await fetch("/api/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, available: !item.available }),
    });

    setCategories((prev) =>
      prev.map((category) => ({
        ...category,
        items: category.items.map((current) =>
          current.id === item.id
            ? { ...current, available: !current.available }
            : current
        ),
      }))
    );
  };

  const deleteItem = async (id: string) => {
    if (!confirm("حذف شود؟")) return;

    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });

    if (res.ok) {
      setCategories((prev) =>
        prev.map((category) => ({
          ...category,
          items: category.items.filter((item) => item.id !== id),
        }))
      );
      toast.success("آیتم حذف شد");
    } else {
      toast.error("خطا در حذف آیتم");
    }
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
      setShowCatForm(false);
      toast.success("دسته‌بندی اضافه شد");
    } else {
      toast.error("خطا در افزودن دسته‌بندی");
    }
  };

  const deleteCategory = async (id: string, name: string) => {
    if (!confirm(`دسته‌بندی «${name}» حذف شود؟`)) return;

    try {
      const res = await fetch(`/api/menu/categories/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setCategories((prev) => prev.filter((category) => category.id !== id));
        toast.success("دسته‌بندی حذف شد");
      } else {
        toast.error(data?.error || "خطا در حذف دسته‌بندی");
      }
    } catch {
      toast.error("خطا در حذف دسته‌بندی");
    }
  };

  return (
    <div className="relative space-y-6 md:space-y-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.14),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 backdrop-blur-md">
            <Layers3 className="h-3.5 w-3.5 text-gold-400" />
            مدیریت منوی رستوران
          </div>

          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
              مدیریت منو
            </h1>
            <p className="text-sm text-white/55 md:text-base">
              {totalItems} آیتم در {categories.length} دسته‌بندی
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <motion.button
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCatForm((v) => !v)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/75 transition-all hover:bg-white/10 hover:text-white"
          >
            <Plus className="h-4 w-4" />
            دسته‌بندی جدید
          </motion.button>

          <motion.button
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={openAdd}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-black transition-all hover:opacity-95"
          >
            <PackagePlus className="h-4 w-4" />
            آیتم جدید
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showCatForm ? (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.99 }}
            className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-4 shadow-[0_20px_80px_rgba(0,0,0,0.25)] backdrop-blur-xl md:p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="نام دسته‌بندی..."
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-all focus:border-gold-400/50 focus:bg-white/[0.07]"
              />

              <button
                onClick={addCategory}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-200 transition-all hover:bg-green-500/15"
              >
                <Check className="h-4 w-4" />
                ثبت
              </button>

              <button
                onClick={() => setShowCatForm(false)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/60 transition-all hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
                بستن
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="space-y-8">
        {categories.map((cat, catIndex) => (
          <motion.section
            key={cat.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: catIndex * 0.05 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-gold-400">
                  <UtensilsCrossed className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white md:text-xl">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-white/45">{cat.items.length} آیتم</p>
                </div>
              </div>

              <div className="h-px flex-1 bg-gradient-to-r from-white/15 via-white/10 to-transparent" />

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/55">
                  {cat.items.length} مورد
                </span>

                <button
                  onClick={() => deleteCategory(cat.id, cat.name)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-200 transition-all hover:bg-red-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  حذف دسته
                </button>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 shadow-[0_18px_70px_rgba(0,0,0,0.12)] md:p-4">
              <AnimatePresence>
                {cat.items.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-40 flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-white/10 bg-white/[0.02] text-center"
                  >
                    <ImageIcon className="h-8 w-8 text-white/15" />
                    <p className="mt-3 text-sm text-white/40">
                      هنوز آیتمی در این دسته‌بندی ثبت نشده است.
                    </p>
                  </motion.div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {cat.items.map((item, index) => (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.24, delay: index * 0.03 }}
                        whileHover={{ y: -4 }}
                        className="group relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.045] shadow-[0_18px_60px_rgba(0,0,0,0.18)] transition-all hover:border-gold-400/20"
                      >
                        <div className="relative h-40 overflow-hidden bg-black/20">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(245,200,92,0.12),transparent_55%)] text-white/20">
                              <ImageIcon className="h-10 w-10" />
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1117] via-[#0f1117]/35 to-transparent" />
                          <div className="absolute right-3 top-3 flex items-center gap-2">
                            <span
                              className={cn(
                                "rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md",
                                item.available
                                  ? "border-emerald-400/20 bg-emerald-400/15 text-emerald-200"
                                  : "border-white/10 bg-black/30 text-white/45"
                              )}
                            >
                              {item.available ? "موجود" : "ناموجود"}
                            </span>
                          </div>

                          <div className="absolute bottom-3 left-3 rounded-2xl border border-gold-400/20 bg-black/40 px-3 py-2 text-sm font-black text-gold-300 backdrop-blur-md">
                            {item.price.toLocaleString()} ت
                          </div>
                        </div>

                        <div className="space-y-4 p-4">
                          <div>
                            <h3 className="truncate text-lg font-black text-white">{item.name}</h3>
                            {item.description ? (
                              <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-white/40">
                                {item.description}
                              </p>
                            ) : (
                              <p className="mt-1 min-h-10 text-xs leading-5 text-white/20">
                                توضیحی برای این آیتم ثبت نشده است.
                              </p>
                            )}
                          </div>

                          {item.ingredients?.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {item.ingredients.slice(0, 4).map((ingredient) => (
                                <span
                                  key={ingredient}
                                  className="rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[11px] text-white/50"
                                >
                                  {ingredient}
                                </span>
                              ))}
                              {item.ingredients.length > 4 ? (
                                <span className="rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[11px] text-white/35">
                                  +{item.ingredients.length - 4}
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.025] px-3 py-2 text-xs text-white/30">
                              ترکیبات ثبت نشده است.
                            </div>
                          )}

                          <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                            <button
                              onClick={() => toggleAvailable(item)}
                              className={cn(
                                "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-medium transition-all",
                                item.available
                                  ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/15"
                                  : "border border-white/10 bg-white/5 text-white/45 hover:bg-white/10 hover:text-white"
                              )}
                              title={item.available ? "موجود" : "ناموجود"}
                            >
                              {item.available ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                              وضعیت
                            </button>

                            <button
                              onClick={() => openEdit(item)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-white/65 transition-all hover:bg-white/10 hover:text-white"
                              title="ویرایش"
                            >
                              <Pencil className="h-4 w-4" />
                              ویرایش
                            </button>

                            <button
                              onClick={() => deleteItem(item.id)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-red-400/15 bg-red-400/10 px-3 py-2.5 text-xs text-red-200/80 transition-all hover:bg-red-400/15 hover:text-red-200"
                              title="حذف"
                            >
                              <Trash2 className="h-4 w-4" />
                              حذف
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        ))}
      </div>

      <AnimatePresence>
        {showForm ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 24 }}
              transition={{ duration: 0.25 }}
              className="max-h-[90vh] w-full max-w-2xl scrollbar-hide overflow-y-auto rounded-[2rem] border border-white/10 bg-[#0f1117]/95 p-5 shadow-[0_30px_120px_rgba(0,0,0,0.5)] backdrop-blur-xl md:p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/45">فرم آیتم منو</p>
                  <h3 className="text-xl font-bold text-white">
                    {editItem ? "ویرایش آیتم" : "آیتم جدید"}
                  </h3>
                </div>

                <button
                  onClick={() => setShowForm(false)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl bg-white/5 text-white/55 transition-all hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { key: "name", label: "نام", type: "text", placeholder: "مثال: لاته" },
                  { key: "price", label: "قیمت (تومان)", type: "number", placeholder: "۵۰۰۰۰" },
                  { key: "description", label: "توضیحات", type: "text", placeholder: "اختیاری" },
                  { key: "imageUrl", label: "لینک تصویر", type: "url", placeholder: "https://..." },
                ].map(({ key, label, type, placeholder }) => (
                  <div key={key} className="space-y-1.5">
                    <label className="text-xs text-white/40">{label}</label>
                    <input
                      type={type}
                      value={(form as any)[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      placeholder={placeholder}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none transition-all focus:border-gold-400/50 focus:bg-white/[0.07]"
                    />
                  </div>
                ))}

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs text-white/40">
                    ترکیبات (با کاما جدا کن)
                  </label>
                  <input
                    type="text"
                    value={form.ingredients}
                    onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                    placeholder="شیر، قهوه، شکر"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none transition-all focus:border-gold-400/50 focus:bg-white/[0.07]"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <DropdownSelect
                    label={editItem ? "دسته‌بندی" : "دسته‌بندی‌ها"}
                    placeholder={editItem ? "انتخاب دسته‌بندی" : "انتخاب دسته‌بندی‌ها"}
                    options={categoryOptions}
                    value={editItem ? form.categoryIds[0] : undefined}
                    values={editItem ? undefined : form.categoryIds}
                    multiple={!editItem}
                    searchable
                    helperText={
                      editItem
                        ? "ویرایش فعلاً برای یک دسته‌بندی انجام می‌شود."
                        : "می‌توان یک یا چند دسته‌بندی را هم‌زمان انتخاب کرد."
                    }
                    onChange={(next) =>
                      setForm({
                        ...form,
                        categoryIds: Array.isArray(next) ? next : [next],
                      })
                    }
                    emptyText="هیچ دسته‌بندی‌ای وجود ندارد"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={saveItem}
                  disabled={loading || !form.name || !form.price || !form.categoryIds.length}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 font-bold text-black transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-1"
                >
                  {loading ? "در حال ذخیره..." : editItem ? "ذخیره تغییرات" : "افزودن آیتم"}
                </button>

                <button
                  onClick={() => setShowForm(false)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-white/70 transition-all hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  انصراف
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
