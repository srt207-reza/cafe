"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Plus,
  Download,
  QrCode,
  Sparkles,
  Table2,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";

type Table = { id: string; number: number };

function QRCard({
  table,
  index,
  onDelete,
}: {
  table: Table;
  index: number;
  onDelete: (id: string, number: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [origin, setOrigin] = useState("");
  const url = origin ? `${origin.replace(/\/$/, "")}/menu/${table.id}` : "";

  useEffect(() => {
    setOrigin(process.env.NEXT_PUBLIC_URL || window.location.origin);
  }, []);

  useEffect(() => {
    if (canvasRef.current && url) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 180,
        margin: 2,
        color: {
          dark: "#111111",
          light: "#FFFFFF",
        },
      });
    }
  }, [url]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `table-${table.number}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    toast.success(`QR میز ${table.number} دانلود شد`);
  };

  const handleDelete = () => {
    onDelete(table.id, table.number);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
      whileHover={{ y: -6 }}
      className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-all hover:border-white/20 hover:bg-white/[0.06]"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-gold-500/10 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative space-y-5">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/60">
            <Table2 className="h-3.5 w-3.5 text-gold-400" />
            QR میز
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 shadow-lg shadow-gold-500/20">
            <span className="text-sm font-black text-black">{table.number}</span>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xl font-bold text-white">میز {table.number}</p>
          <p className="text-sm leading-6 text-white/55">
            اسکن کنید تا مستقیم وارد منوی این میز شوید
          </p>
        </div>

        <div className="flex justify-center">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="rounded-[1.75rem] bg-white p-4 shadow-[0_20px_60px_rgba(0,0,0,0.25)] ring-1 ring-black/5"
          >
            <canvas ref={canvasRef} className="block rounded-2xl" />
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={download}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white/75 transition-all hover:bg-white/10 hover:text-white active:scale-[0.99]"
          >
            <Download className="h-4 w-4" />
            دانلود QR
          </button>

          <button
            onClick={handleDelete}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200 transition-all hover:bg-red-500/15 hover:text-red-100 active:scale-[0.99]"
          >
            <Trash2 className="h-4 w-4" />
            حذف میز
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function TablesClient({ tables: init }: { tables: Table[] }) {
  const [tables, setTables] = useState(init);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const addTable = async () => {
    setAdding(true);
    try {
      const nextNumber = (tables[tables.length - 1]?.number ?? 0) + 1;

      const res = await fetch("/api/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: nextNumber }),
      });

      if (res.ok) {
        const t = await res.json();
        setTables((prev) => [...prev, t]);
        toast.success(`میز ${nextNumber} اضافه شد`);
      } else {
        toast.error("خطا در افزودن میز");
      }
    } finally {
      setAdding(false);
    }
  };

  const deleteTable = async (id: string, number: number) => {
    if (!confirm(`میز ${number} و سفارش‌های مربوط به آن حذف شوند؟`)) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/tables/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setTables((prev) => prev.filter((t) => t.id !== id));
        toast.success(`میز ${number} حذف شد`);
      } else {
        toast.error(data?.error || "خطا در حذف میز");
      }
    } catch {
      toast.error("خطا در حذف میز");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="relative space-y-6 md:space-y-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.14),transparent_55%)]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            مدیریت QR میزها
          </div>

          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
              QR Code میزها
            </h1>
            <p className="text-sm text-white/55 md:text-base">
              {tables.length} میز فعال برای ورود سریع به منو
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={addTable}
          disabled={adding}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-black shadow-[0_20px_50px_rgba(245,200,92,0.22)] transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Plus className="h-4 w-4" />
          {adding ? "در حال افزودن..." : "افزودن میز"}
        </motion.button>
      </motion.div>

      <AnimatePresence mode="wait">
        {tables.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.98, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 16 }}
            className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-10 text-center shadow-[0_20px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl md:p-16"
          >
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-white/5">
              <QrCode className="h-9 w-9 text-white/20" />
            </div>
            <p className="text-white/50">هنوز میزی اضافه نشده</p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div
        layout
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        <AnimatePresence>
          {tables.map((t, index) => (
            <QRCard
              key={t.id}
              table={t}
              index={index}
              onDelete={deleteTable}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {deletingId && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl border border-white/10 bg-black/80 px-4 py-3 text-sm text-white shadow-xl backdrop-blur">
          در حال حذف میز...
        </div>
      )}
    </div>
  );
}