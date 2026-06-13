"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Coffee, Lock, User, AlertCircle, ShieldCheck, Sparkles } from "lucide-react";

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", { ...form, redirect: false });
    if (res?.ok) {
      router.push("/dashboard");
    } else {
      setError("نام کاربری یا رمز عبور اشتباه است");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(232,160,0,0.08),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.04),_transparent_28%)]" />
      </div>

      <div className="relative z-10 w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl gold-gradient shadow-2xl shadow-gold-500/20">
            <Coffee className="h-10 w-10 text-black" strokeWidth={1.5} />
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/60 backdrop-blur">
            <Sparkles className="h-4 w-4 text-gold-400" />
            دسترسی اختصاصی مدیریت
          </div>
          <h1 className="mt-5 text-3xl font-black text-white">پنل مدیریت</h1>
          <p className="mt-2 text-sm text-white/45">ورود به سیستم مدیریت کافه</p>
        </div>

        <div className="glass rounded-[2rem] p-6 md:p-8 shadow-2xl border border-white/10">
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-medium text-white/50 tracking-wider uppercase">
                نام کاربری
              </label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="admin"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 pr-11 text-white placeholder:text-white/20 transition-all focus:border-gold-400/50 focus:bg-white/10 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-white/50 tracking-wider uppercase">
                رمز عبور
              </label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 pr-11 text-white placeholder:text-white/20 transition-all focus:border-gold-400/50 focus:bg-white/10 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 animate-fade-in">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl gold-gradient py-3.5 font-bold text-black transition-all hover:-translate-y-0.5 hover:opacity-95 hover:shadow-lg hover:shadow-gold-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                  در حال ورود...
                </span>
              ) : (
                "ورود به پنل"
              )}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-gold-400" />
              <p className="text-sm text-white/45 leading-7">
                این فرم برای تجربه‌ای تمیز و حرفه‌ای طراحی شده است.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
