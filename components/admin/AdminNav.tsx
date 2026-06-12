"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Coffee, LayoutDashboard, UtensilsCrossed,
  BarChart3, QrCode, LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/menu-management", label: "مدیریت منو", icon: UtensilsCrossed },
  { href: "/reports", label: "گزارشات", icon: BarChart3 },
  { href: "/tables", label: "QR میزها", icon: QrCode },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed right-0 top-0 h-full w-64 flex-col glass border-l border-white/5 z-40">
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl gold-gradient flex items-center justify-center shadow-lg shadow-gold-500/20">
              <Coffee className="w-5 h-5 text-black" />
            </div>
            <div>
              <p className="font-bold text-white">کافه</p>
              <p className="text-white/30 text-xs">پنل مدیریت</p>
            </div>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 p-4 space-y-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all text-sm font-medium",
                  active
                    ? "gold-gradient text-black shadow-lg shadow-gold-500/20"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all w-full text-sm"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 z-50 flex justify-around py-3 px-4">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 text-xs transition-all",
                active ? "text-gold-400" : "text-white/30"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
