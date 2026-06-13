import Link from "next/link";
import { Coffee, ChevronLeft, QrCode, Utensils, Sparkles, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let firstTable: { id: string } | null = null;

  try {
    firstTable = await prisma.table.findFirst({
      orderBy: { number: "asc" },
      select: { id: true },
    });
  } catch (error) {
    console.error("HOME PAGE TABLE LOOKUP ERROR:", error);
  }

  const customerHref = firstTable ? `/menu/${firstTable.id}` : "/tables";

  return (
    <div className="min-h-screen overflow-hidden relative flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-8rem] right-[-6rem] h-80 w-80 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-[-4rem] h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(232,160,0,0.08),_transparent_35%),radial-gradient(circle_at_bottom_left,_rgba(255,255,255,0.05),_transparent_30%)]" />
      </div>

      <div className="relative z-10 w-full max-w-5xl">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
          <div className="text-center lg:text-right space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 backdrop-blur">
              <Sparkles className="h-4 w-4 text-gold-400" />
              تجربه سفارش مدرن برای کافه
            </div>

            <div className="space-y-5">
              <div className="mx-auto lg:mx-0 flex h-20 w-20 items-center justify-center rounded-3xl gold-gradient shadow-2xl shadow-gold-500/20">
                <Coffee className="h-10 w-10 text-black" />
              </div>
              <div className="space-y-3">
                <h1 className="text-4xl md:text-6xl font-black tracking-tight">کافه</h1>
                <p className="mx-auto max-w-xl lg:mx-0 text-base md:text-lg text-white/55 leading-8">
                  داشبورد مدیریت، منوی مشتری، و QR میزها با یک رابط تیره، تمیز و خوانا.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link
                href={customerHref}
                className="group inline-flex items-center justify-center gap-3 rounded-2xl gold-gradient px-6 py-4 font-bold text-black shadow-xl shadow-gold-500/20 transition-all hover:opacity-95 hover:-translate-y-0.5"
              >
                <Utensils className="h-5 w-5" />
                مشاهده منو
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 font-semibold text-white/100 backdrop-blur transition-all hover:bg-white/10 hover:border-white/20"
              >
                <QrCode className="h-5 w-5" />
                پنل مدیریت
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="glass rounded-3xl p-5 text-center sm:text-right">
                <p className="text-xs text-white/55">وضعیت دسترسی</p>
                <p className="mt-2 text-lg font-bold text-white">{firstTable ? "آماده سفارش" : "در انتظار افزودن میز"}</p>
              </div>
              <div className="glass rounded-3xl p-5 text-center sm:text-right">
                <p className="text-xs text-white/55">تجربه مشتری</p>
                <p className="mt-2 text-lg font-bold text-white">موبایل‌فرست</p>
              </div>
              <div className="glass rounded-3xl p-5 text-center sm:text-right">
                <p className="text-xs text-white/55">رابط مدیریت</p>
                <p className="mt-2 text-lg font-bold text-white">شیک و مینیمال</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 -translate-y-3 translate-x-3 rounded-[2rem] bg-white/5 blur-2xl" />
            <div className="relative glass rounded-[2rem] p-5 md:p-7 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs text-white/55">شروع سریع</p>
                  <p className="mt-1 text-xl font-bold text-white">دو مسیر اصلی</p>
                </div>
                <div className="rounded-2xl gold-gradient px-3 py-2 text-sm font-bold text-black">Café</div>
              </div>

              <div className="mt-5 grid gap-4">
                <Link
                  href={customerHref}
                  className="group flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-gold-500/30 hover:bg-white/[0.05]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-500/10">
                    <Utensils className="h-6 w-6 text-gold-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">صفحه مشتری</p>
                    <p className="mt-1 text-sm text-white/45">ثبت سفارش از طریق QR یا لینک میز</p>
                  </div>
                  <ChevronLeft className="h-5 w-5 text-white/50 transition-transform group-hover:-translate-x-1" />
                </Link>

                <Link
                  href="/login"
                  className="group flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-white/20 hover:bg-white/[0.05]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
                    <QrCode className="h-6 w-6 text-white/70" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">ورود مدیریت</p>
                    <p className="mt-1 text-sm text-white/45">دسترسی به داشبورد، منو و گزارشات</p>
                  </div>
                  <ChevronLeft className="h-5 w-5 text-white/50 transition-transform group-hover:-translate-x-1" />
                </Link>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <p className="text-sm text-white/45 leading-7">
                    طراحی این صفحه برای نمایش تم حرفه‌ای پروژه، هم در موبایل و هم دسکتاپ، سبک‌تر و منظم‌تر شده است.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
