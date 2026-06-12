// app/page.tsx
import Link from "next/link";
import { Coffee, ChevronLeft, QrCode, Utensils } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const firstTable = await prisma.table.findFirst({
    orderBy: { number: "asc" },
    select: { id: true },
  });

  const customerHref = firstTable ? `/menu/${firstTable.id}` : "/admin/tables";

  return (
    <div className="min-h-screen bg-surface-900 flex flex-col items-center justify-center px-4 relative overflow-hidden">

      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-gold-400/5 rounded-full blur-2xl pointer-events-none" />

      {/* Logo & Title */}
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/30">
          <Coffee className="w-10 h-10 text-surface-900" />
        </div>
        <h1 className="text-5xl font-bold text-white tracking-tight">کافه</h1>
        <p className="text-surface-50/50 text-lg">خوش آمدید</p>
      </div>

      {/* Divider */}
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent my-10" />

      {/* Cards */}
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm animate-slide-up">

        {/* Customer */}
        <Link
          href={customerHref}
          className="group flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl bg-surface-100 border border-white/5 hover:border-gold-500/40 hover:bg-surface-50 transition-all duration-300 shadow-xl"
        >
          <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center group-hover:bg-gold-500/20 transition-colors">
            <Utensils className="w-6 h-6 text-gold-400" />
          </div>
          <div className="text-center">
            <p className="text-white font-semibold">مشاهده منو</p>
            <p className="text-surface-50/40 text-xs mt-1">
              {firstTable ? "ثبت سفارش آنلاین" : "ابتدا یک میز اضافه کنید"}
            </p>
          </div>
          <ChevronLeft className="w-4 h-4 text-gold-400/50 group-hover:text-gold-400 transition-colors rotate-180" />
        </Link>

        {/* Admin */}
        <Link
          href="/login"
          className="group flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl bg-surface-100 border border-white/5 hover:border-white/20 hover:bg-surface-50 transition-all duration-300 shadow-xl"
        >
          <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
            <QrCode className="w-6 h-6 text-white/60 group-hover:text-white/80 transition-colors" />
          </div>
          <div className="text-center">
            <p className="text-white font-semibold">پنل مدیریت</p>
            <p className="text-surface-50/40 text-xs mt-1">ورود اختصاصی</p>
          </div>
          <ChevronLeft className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors rotate-180" />
        </Link>

      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-surface-50/20 text-xs">
        سیستم مدیریت کافه
      </p>
    </div>
  );
}
