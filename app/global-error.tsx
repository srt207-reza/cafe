"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-background text-white antialiased">
        <main className="relative min-h-screen overflow-hidden px-6 py-10">
          {/* <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.16),transparent_60%)]" />
            <div className="absolute left-1/2 top-24 h-80 w-80 -translate-x-1/2 rounded-full bg-rose-500/10 blur-3xl" />
          </div> */}

          <section className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl items-center justify-center">
            <div className="glass w-full rounded-[2.25rem] p-6 text-center shadow-[0_30px_120px_rgba(0,0,0,0.45)] md:p-8">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-rose-500/20 bg-rose-500/10">
                <AlertTriangle className="h-10 w-10 text-rose-300" />
              </div>

              <div className="mt-6 space-y-3">
                <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
                  خطای بحرانی در برنامه
                </h1>
                <p className="mx-auto max-w-lg text-sm leading-7 text-white/55 md:text-base">
                  برنامه با یک خطای جدی مواجه شده است. صفحه را دوباره بارگذاری کن
                  یا به خانه برگرد.
                </p>
              </div>

              {error?.digest ? (
                <p className="mt-4 text-xs text-white/30">شناسه خطا: {error.digest}</p>
              ) : null}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  onClick={() => reset()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 font-bold text-black transition-all hover:opacity-95"
                >
                  <RefreshCcw className="h-4 w-4" />
                  تلاش دوباره
                </button>

                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3 text-white/80 transition-all hover:bg-white/10 hover:text-white"
                >
                  <Home className="h-4 w-4" />
                  صفحه اصلی
                </Link>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
