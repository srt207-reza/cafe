"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Coffee,
  LayoutDashboard,
  UtensilsCrossed,
  BarChart3,
  QrCode,
  LogOut,
  Settings,
  Percent,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/menu-management", label: "مدیریت منو", icon: UtensilsCrossed },
  { href: "/reports", label: "گزارشات", icon: BarChart3 },
  { href: "/tables", label: "QR میزها", icon: QrCode },
  { href: "/discounts", label: "تخفیف‌ها", icon: Percent },
  { href: "/settings", label: "تنظیمات", icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden md:flex fixed right-0 top-0 h-full w-64 flex-col glass border-l border-white/5 z-40">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl gold-gradient flex items-center justify-center shadow-lg shadow-gold-500/20">
              <Coffee className="w-5 h-5 text-black" />
            </div>
            <div>
              <p className="font-bold text-white">کافه</p>
              <p className="text-white/50 text-xs">پنل مدیریت</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                  active
                    ? "gold-gradient text-black shadow-lg shadow-gold-500/20"
                    : "text-white/55 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white/55 transition-all hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </button>
        </div>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/5 bg-black/30 backdrop-blur-xl">
        <div className="flex gap-1 overflow-x-auto px-3 py-3">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-w-16 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] transition-all",
                  active ? "bg-white/10 text-gold-400" : "text-white/55 hover:text-white"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="leading-none">{label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex min-w-16 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] text-white/55 transition-all hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="w-5 h-5" />
            <span className="leading-none">خروج</span>
          </button>
        </div>
      </nav>
    </>
  );
}
