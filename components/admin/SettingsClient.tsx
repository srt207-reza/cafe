"use client";

import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { KeyRound, Percent, Save, ShieldCheck, Sparkles, UserRound, LockKeyhole, Settings2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function Field({
  id,
  label,
  icon: Icon,
  children,
  helper,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  children: ReactNode;
  helper?: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="flex items-center gap-2 text-xs font-medium text-white/50">
        <Icon className="h-3.5 w-3.5 text-gold-300" />
        {label}
      </label>
      {children}
      {helper ? <p className="text-xs leading-5 text-white/30">{helper}</p> : null}
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3.5 text-sm text-white placeholder:text-white/20 outline-none transition-all focus:border-gold-400/45 focus:bg-white/[0.07] focus:ring-2 focus:ring-gold-400/15";

export default function SettingsClient({
  initialUsername,
  initialTaxRate,
}: {
  initialUsername: string;
  initialTaxRate: number;
}) {
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [taxRate, setTaxRate] = useState<number>(initialTaxRate ?? 0);
  const [loading, setLoading] = useState(false);

  const passwordScore = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Zآ-ی]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9آ-ی]/.test(password)) score += 1;
    return score;
  }, [password]);

  const passwordLabel = ["بدون تغییر", "ضعیف", "متوسط", "خوب", "قوی"][passwordScore] ?? "بدون تغییر";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      toast.error("نام کاربری نمی‌تواند خالی باشد");
      return;
    }

    if (password && password !== confirmPassword) {
      toast.error("کلمه‌های عبور با هم مطابقت ندارند");
      return;
    }

    if (taxRate < 0 || taxRate > 100) {
      toast.error("نرخ مالیات باید بین ۰ تا ۱۰۰ باشد");
      return;
    }

    const payload: { username?: string; password?: string; taxRate: number } = {
      taxRate: Number(taxRate) || 0,
    };

    if (username.trim() !== initialUsername) payload.username = username.trim();
    if (password) payload.password = password;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success("تغییرات با موفقیت ذخیره شد");
        setPassword("");
        setConfirmPassword("");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "خطا در ذخیره تغییرات");
      }
    } catch {
      toast.error("خطای شبکه");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative space-y-6 md:space-y-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.16),transparent_58%)]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/[0.045] p-5 shadow-[0_28px_95px_rgba(0,0,0,0.26)] backdrop-blur-xl md:p-7"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_36%),radial-gradient(circle_at_bottom_left,rgba(245,200,92,0.14),transparent_44%)]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/15 px-3 py-1.5 text-xs text-white/60 backdrop-blur-md">
              <Settings2 className="h-3.5 w-3.5 text-gold-300" />
              تنظیمات حساب و مالیات
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">تنظیمات حساب</h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/50 md:text-base">
                اطلاعات ورود ادمین، رمز عبور و نرخ مالیات عمومی سفارش‌ها را از این بخش مدیریت کن.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[26rem]">
            <div className="rounded-[1.5rem] border border-white/10 bg-black/15 p-4">
              <p className="text-xs text-white/35">نام کاربری فعلی</p>
              <p className="mt-1 truncate text-lg font-black text-white">{initialUsername || "ثبت نشده"}</p>
            </div>
            <div className="rounded-[1.5rem] border border-gold-400/15 bg-gold-400/10 p-4">
              <p className="text-xs text-gold-100/55">مالیات فعال</p>
              <p className="mt-1 text-lg font-black text-gold-200">{taxRate || 0}%</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-[0_20px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl"
        >
          <div className="border-b border-white/5 px-5 py-4">
            <h2 className="text-lg font-black text-white">اطلاعات ورود</h2>
            <p className="mt-1 text-xs leading-5 text-white/35">برای افزایش امنیت، رمز جدید را فقط زمانی وارد کن که قصد تغییر آن را داری.</p>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <Field id="username" label="نام کاربری" icon={UserRound} helper="نام کاربری برای ورود به پنل ادمین استفاده می‌شود.">
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
                placeholder="admin"
              />
            </Field>

            <Field id="taxRate" label="نرخ مالیات سفارش‌ها" icon={Percent} helper="این درصد روی سفارش‌های جدید ذخیره می‌شود.">
              <div className="relative">
                <input
                  id="taxRate"
                  type="number"
                  min={0}
                  max={100}
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className={cn(inputClass, "pl-12")}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gold-300">%</span>
              </div>
            </Field>

            <Field id="password" label="کلمه عبور جدید" icon={KeyRound} helper="حداقل ۸ کاراکتر و ترکیب عدد/نماد پیشنهاد می‌شود.">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="بدون تغییر بگذار"
              />
            </Field>

            <Field id="confirmPassword" label="تکرار کلمه عبور" icon={LockKeyhole} helper="برای جلوگیری از اشتباه، رمز جدید را دوباره وارد کن.">
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder="تکرار رمز جدید"
              />
            </Field>
          </div>

          <div className="border-t border-white/5 px-5 py-4">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3.5 text-sm font-black text-black transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Save className="h-4 w-4" />
              {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </motion.form>

        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="space-y-4"
        >
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-200">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-black text-white">وضعیت امنیت</h3>
                <p className="mt-1 text-xs text-white/35">قدرت رمز جدید: {passwordLabel}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    passwordScore >= step ? "bg-gold-400" : "bg-white/10"
                  )}
                />
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/15 p-4 text-xs leading-6 text-white/40">
              رمز عبور فعلی در پنل نمایش داده نمی‌شود. اگر فیلدهای رمز را خالی بگذاری، فقط نام کاربری و مالیات ذخیره می‌شوند.
            </div>
          </div>

          <div className="rounded-[2rem] border border-gold-400/15 bg-gold-400/10 p-5 shadow-[0_20px_80px_rgba(0,0,0,0.18)]">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-black/15 px-3 py-1 text-xs font-medium text-gold-100/75">
              <Sparkles className="h-3.5 w-3.5" />
              نکته عملیاتی
            </div>
            <p className="text-sm leading-7 text-gold-50/70">
              نرخ مالیات در لحظه ثبت سفارش روی همان سفارش کپی می‌شود؛ بنابراین تغییر مالیات، فاکتورهای قبلی را تغییر نمی‌دهد.
            </p>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
