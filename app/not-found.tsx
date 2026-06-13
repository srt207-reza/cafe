import Link from "next/link";
import { ArrowLeft, Home, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-10">
      {/* <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.16),transparent_60%)]" />
        <div className="absolute left-1/2 top-24 h-80 w-80 -translate-x-1/2 rounded-full bg-rose-500/10 blur-3xl" />
      </div> */}

      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl items-center justify-center">
        <div className="glass w-full rounded-[2.25rem] p-6 text-center shadow-[0_30px_120px_rgba(0,0,0,0.45)] md:p-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-white/10 bg-white/[0.04]">
            <span className="text-3xl font-black text-gold-gradient">404</span>
          </div>

          <div className="mt-6 space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
              صفحه پیدا نشد
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-7 text-white/55 md:text-base">
              این آدرس وجود ندارد یا صفحه جابه‌جا شده است. از مسیرهای زیر به
              بخش‌های اصلی پروژه برگرد.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 font-bold text-black transition-all hover:opacity-95"
            >
              <Home className="h-4 w-4" />
              صفحه اصلی
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3 text-white/80 transition-all hover:bg-white/10 hover:text-white"
            >
              <Sparkles className="h-4 w-4" />
              داشبورد
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
