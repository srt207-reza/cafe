"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  Ban,
  Filter,
  ChevronLeft,
  ChevronRight,
  Download,
  Sparkles,
  Upload,
  FileSpreadsheet,
  Printer,
  ReceiptText,
  X,
  AlertTriangle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import ReportDateRangePicker from "@/components/report-date-range-picker";
import DropdownSelect from "@/components/ui/dropdown-select";

const STATUS_MAP: Record<string, string> = {
  PENDING: "در انتظار",
  PREPARING: "در حال آماده‌سازی",
  DONE: "تحویل داده شد",
  CANCELLED: "لغو شد",
};

type OrderItem = {
  id: string;
  quantity: number;
  price: number;
  menuItem: { name: string };
};

type Order = {
  id: string;
  status: string;
  total: number;
  tax?: number | null;
  createdAt: string;
  table: { number: number };
  items: OrderItem[];
  discount?: { name: string; percentage?: number | null; amount?: number | null } | null;
};

type ImportPayloadRow = {
  orderId?: string;
  tableNumber: unknown;
  status: unknown;
  items: unknown;
  total?: unknown;
  discountName?: unknown;
  tax?: unknown;
  createdAt?: unknown;
};

const pageSize = 8;

function statusChipClass(status: string) {
  if (status === "DONE") return "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
  if (status === "CANCELLED") return "bg-rose-500/10 text-rose-300 border-rose-500/20";
  if (status === "PREPARING") return "bg-sky-500/10 text-sky-300 border-sky-500/20";
  return "bg-amber-500/10 text-amber-300 border-amber-500/20";
}

function formatItems(order: Order) {
  return order.items.map((i) => `${i.menuItem.name} × ${i.quantity}`).join("، ");
}

function discountText(order: Order) {
  if (!order.discount) return "بدون تخفیف";
  if (order.discount.percentage && order.discount.percentage > 0) {
    return `${order.discount.name} (${order.discount.percentage}%)`;
  }
  if (order.discount.amount && order.discount.amount > 0) {
    return `${order.discount.name} (${order.discount.amount.toLocaleString()} ت)`;
  }
  return order.discount.name;
}

function getExcelValue(row: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== "") return row[key];
  }
  return "";
}

function normalizeExcelRows(rows: Record<string, unknown>[]) {
  return rows
    .map<ImportPayloadRow>((row) => ({
      orderId: String(getExcelValue(row, ["شناسه سفارش", "orderId", "id"]) || "").trim() || undefined,
      tableNumber: getExcelValue(row, ["شماره میز", "میز", "tableNumber", "table"]),
      status: getExcelValue(row, ["وضعیت", "status"]),
      items: getExcelValue(row, ["آیتم‌ها", "آیتم ها", "items"]),
      total: getExcelValue(row, ["جمع کل", "مبلغ کل", "total"]),
      discountName: getExcelValue(row, ["تخفیف", "نام تخفیف", "discount", "discountName"]),
      tax: getExcelValue(row, ["مالیات درصد", "مالیات", "tax"]),
      createdAt: getExcelValue(row, ["تاریخ", "createdAt", "date"]),
    }))
    .filter((row) => row.tableNumber || row.items || row.total);
}

function StatCard({
  icon: Icon,
  label,
  value,
  helper,
}: {
  icon: any;
  label: string;
  value: string | number;
  helper?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045] p-5 shadow-[0_18px_70px_rgba(0,0,0,0.18)] backdrop-blur-xl"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,200,92,0.13),transparent_50%)]" />
      <div className="relative flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-black/15">
          <Icon className="h-5 w-5 text-gold-300" />
        </div>
        <div>
          <p className="text-xs text-white/45">{label}</p>
          <p className="mt-1 text-2xl font-black text-white">{value}</p>
          {helper ? <p className="mt-1 text-[11px] text-white/30">{helper}</p> : null}
        </div>
      </div>
    </motion.div>
  );
}

export default function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [searched, setSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [printOrder, setPrintOrder] = useState<Order | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (status) p.set("status", status);
      if (from) p.set("from", from);
      if (to) p.set("to", to);

      const res = await fetch(`/api/orders?${p}`);
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.error || "خطا در دریافت گزارش سفارش‌ها");
        setOrders([]);
        setSearched(true);
        return;
      }

      setOrders(Array.isArray(data) ? data : []);
      setPage(1);
      setSearched(true);
    } catch {
      toast.error("ارتباط با API گزارش برقرار نشد");
    } finally {
      setLoading(false);
    }
  };

  const done = useMemo(() => orders.filter((o) => o.status === "DONE"), [orders]);
  const cancelled = useMemo(() => orders.filter((o) => o.status === "CANCELLED"), [orders]);
  const revenue = useMemo(() => done.reduce((s, o) => s + o.total, 0), [done]);
  const average = useMemo(() => (done.length ? Math.round(revenue / done.length) : 0), [done.length, revenue]);

  const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * pageSize;
    return orders.slice(start, start + pageSize);
  }, [orders, page]);

  const paginationRange = useMemo(() => {
    const pages: (number | "...")[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (page > 3) pages.push("...");

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);

    return pages;
  }, [page, totalPages]);

  const exportOrdersToExcel = () => {
    if (!orders.length) {
      toast.error("اول گزارش را دریافت کن");
      return;
    }

    const rows = orders.map((order) => ({
      "شناسه سفارش": order.id,
      "شماره میز": order.table?.number ?? "",
      وضعیت: STATUS_MAP[order.status] ?? order.status,
      "آیتم‌ها": formatItems(order),
      "جمع کل": order.total,
      تخفیف: discountText(order),
      "مالیات درصد": order.tax ?? "",
      تاریخ: new Date(order.createdAt).toISOString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 28 },
      { wch: 12 },
      { wch: 18 },
      { wch: 42 },
      { wch: 14 },
      { wch: 24 },
      { wch: 12 },
      { wch: 24 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "گزارش سفارش‌ها");
    XLSX.writeFile(workbook, `orders-report-${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success("خروجی اکسل آماده شد");
  };

  const downloadImportTemplate = () => {
    const rows = [
      {
        "شناسه سفارش": "",
        "شماره میز": 1,
        وضعیت: "تحویل داده شد",
        "آیتم‌ها": "لاته × 2، کیک شکلاتی × 1",
        "جمع کل": "",
        تخفیف: "بدون تخفیف",
        "مالیات درصد": 0,
        تاریخ: new Date().toISOString(),
      },
    ];
    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 28 },
      { wch: 12 },
      { wch: 18 },
      { wch: 42 },
      { wch: 14 },
      { wch: 24 },
      { wch: 12 },
      { wch: 24 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "قالب ورود سفارش‌ها");
    XLSX.writeFile(workbook, "orders-import-template.xlsx");
  };

  const handleImportFile = async (file?: File | null) => {
    if (!file) return;

    setImporting(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: "" });
      const rows = normalizeExcelRows(rawRows);

      if (!rows.length) {
        toast.error("فایل اکسل ردیف قابل ورود ندارد");
        return;
      }

      const res = await fetch("/api/reports/import-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.error || "ورود اکسل انجام نشد");
        return;
      }

      const errorCount = Array.isArray(data?.errors) ? data.errors.length : 0;
      if (data.imported > 0) toast.success(`${data.imported} سفارش وارد شد`);
      if (data.skipped > 0) toast(`${data.skipped} سفارش تکراری رد شد`);
      if (errorCount > 0) {
        toast.error(`${errorCount} ردیف وارد نشد؛ جزئیات در کنسول ثبت شد`);
        console.table(data.errors);
      }

      await fetchOrders();
    } catch (error) {
      console.error("IMPORT EXCEL ERROR:", error);
      toast.error("خطا در خواندن یا ارسال فایل اکسل");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const openInvoice = (includeDiscount: boolean) => {
    if (!printOrder) return;
    window.open(`/orders/${printOrder.id}/invoice?discount=${includeDiscount ? "1" : "0"}`, "_blank", "noopener,noreferrer");
    setPrintOrder(null);
  };

  return (
    <div className="relative space-y-6 md:space-y-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="overflow-hidden rounded-[2.2rem] border border-white/10 bg-white/[0.045] p-5 shadow-[0_25px_90px_rgba(0,0,0,0.24)] backdrop-blur-xl md:p-7"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,200,92,0.16),transparent_48%)]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/15 px-3 py-1.5 text-xs text-white/60 backdrop-blur-md">
              <Filter className="h-3.5 w-3.5 text-gold-400" />
              گزارشات، اکسل و چاپ فاکتور
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
                گزارشات مالی
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-white/50 md:text-base">
                سفارش‌ها را فیلتر کن، خروجی اکسل بگیر، فایل اکسل وارد کن و فاکتور هر سفارش را با انتخاب تخفیف چاپ کن.
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[28rem]">
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-black transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {loading ? "در حال دریافت..." : "نمایش گزارش"}
            </button>

            <button
              onClick={exportOrdersToExcel}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-100 transition-all hover:bg-emerald-400/15"
            >
              <Download className="h-4 w-4" />
              خروجی Excel
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-sky-400/20 bg-sky-400/10 px-5 py-3 text-sm font-medium text-sky-100 transition-all hover:bg-sky-400/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {importing ? "در حال ورود..." : "ورود Excel"}
            </button>

            <button
              onClick={downloadImportTemplate}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/70 transition-all hover:bg-white/10 hover:text-white"
            >
              <FileSpreadsheet className="h-4 w-4" />
              قالب ورود
            </button>
          </div>
        </div>
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(e) => handleImportFile(e.target.files?.[0])}
      />

      <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_70px_rgba(0,0,0,0.18)] backdrop-blur-xl md:p-6">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-white/60" />
            <p className="text-sm font-medium text-white/60">فیلتر سفارشات</p>
          </div>
          <div className="inline-flex items-start gap-2 rounded-2xl border border-amber-400/15 bg-amber-400/10 px-3 py-2 text-xs leading-5 text-amber-100/70">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ورود اکسل با نام آیتم‌های موجود در منو انجام می‌شود.
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <ReportDateRangePicker
            from={from}
            to={to}
            onChange={(nextFrom, nextTo) => {
              setFrom(nextFrom);
              setTo(nextTo);
            }}
          />

          <DropdownSelect
            label="وضعیت"
            placeholder="همه"
            value={status}
            onChange={(next) => setStatus(String(next))}
            searchable={false}
            options={[
              { value: "", label: "همه" },
              ...Object.entries(STATUS_MAP).map(([v, l]) => ({ value: v, label: l })),
            ]}
          />

          <div className="flex items-end gap-3 md:col-span-2">
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white/75 transition-all hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "..." : "اجرای فیلتر"}
            </button>

            <button
              onClick={() => {
                setFrom("");
                setTo("");
                setStatus("");
                setOrders([]);
                setSearched(false);
                setPage(1);
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/65 transition-all hover:bg-white/10 hover:text-white"
            >
              پاک‌کردن
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {searched && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard icon={ShoppingBag} label="کل سفارشات" value={orders.length} helper="در بازه انتخاب‌شده" />
            <StatCard icon={TrendingUp} label="درآمد کل" value={`${revenue.toLocaleString()} ت`} helper="فقط سفارش‌های تحویل‌شده" />
            <StatCard icon={BarChart3} label="میانگین فاکتور" value={`${average.toLocaleString()} ت`} helper="میانگین سفارش‌های موفق" />
            <StatCard icon={Ban} label="لغو شده" value={cancelled.length} helper={`${done.length} سفارش موفق`} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searched && orders.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 12 }}
            className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-10 text-center shadow-[0_18px_70px_rgba(0,0,0,0.18)] backdrop-blur-xl md:p-16"
          >
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-white/5">
              <ShoppingBag className="h-10 w-10 text-white/20" />
            </div>
            <p className="text-lg font-medium text-white/60">داده‌ای برای نمایش وجود ندارد</p>
            <p className="mt-1 text-sm text-white/25">فیلترها را تغییر بده و دوباره گزارش بگیر</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searched && orders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-[0_18px_70px_rgba(0,0,0,0.18)] backdrop-blur-xl"
          >
            <div className="flex flex-col gap-3 border-b border-white/5 px-5 py-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium text-white/70">لیست سفارشات</p>
                <p className="mt-1 text-xs text-white/35">
                  نمایش {Math.min((page - 1) * pageSize + 1, orders.length)} تا{" "}
                  {Math.min(page * pageSize, orders.length)} از {orders.length}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 text-xs text-white/45">
                <ReceiptText className="h-3.5 w-3.5" />
                چاپ فاکتور از ستون عملیات
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    {["میز", "آیتم‌ها", "جمع", "تخفیف", "وضعیت", "زمان", "عملیات"].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-4 text-right text-xs font-medium text-white/45"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginatedOrders.map((o) => (
                    <tr key={o.id} className="transition-colors hover:bg-white/5">
                      <td className="px-5 py-4 font-medium text-white">
                        میز {o.table.number}
                      </td>
                      <td className="max-w-xs px-5 py-4 text-xs text-white/50">
                        <span className="block truncate">{formatItems(o)}</span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-white">
                        {o.total.toLocaleString()}
                      </td>
                      <td className="px-5 py-4 text-xs text-white/45">
                        <span className="block max-w-36 truncate">{discountText(o)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-xs",
                            statusChipClass(o.status)
                          )}
                        >
                          {STATUS_MAP[o.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-white/45">
                        {new Date(o.createdAt).toLocaleString("fa-IR")}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setPrintOrder(o)}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 transition-all hover:bg-white/10 hover:text-white"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          چاپ فاکتور
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/5 px-5 py-4 md:flex-row md:items-center md:justify-between">
              <p className="text-xs text-white/40">
                صفحه {page} از {totalPages}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 transition-all hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                  قبلی
                </button>

                {paginationRange.map((item, idx) =>
                  item === "..." ? (
                    <span key={`dots-${idx}`} className="px-1 text-white/35">
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => setPage(item)}
                      className={cn(
                        "inline-flex cursor-pointer items-center justify-center rounded-2xl px-3 py-2 text-xs transition-all",
                        page === item
                          ? "border border-white/10 bg-white/10 text-white"
                          : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 transition-all hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  بعدی
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {printOrder ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-[#11141c]/95 p-5 shadow-[0_30px_120px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/20 bg-gold-400/10 text-gold-200">
                    <Printer className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-black text-white">چاپ فاکتور</h3>
                  <p className="mt-1 text-sm leading-6 text-white/45">
                    سفارش میز {printOrder.table.number} را با تخفیف چاپ می‌کنی یا بدون تخفیف؟
                  </p>
                </div>
                <button
                  onClick={() => setPrintOrder(null)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl bg-white/5 text-white/50 transition-all hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-5 rounded-2xl border border-white/10 bg-black/15 p-4 text-sm text-white/55">
                <div className="flex items-center justify-between gap-4">
                  <span>جمع کل</span>
                  <span className="font-bold text-gold-300">{printOrder.total.toLocaleString()} ت</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-4 text-xs">
                  <span>تخفیف فعلی</span>
                  <span className="max-w-44 truncate">{discountText(printOrder)}</span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => openInvoice(true)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-4 py-3 text-sm font-bold text-black transition-all hover:opacity-95"
                >
                  چاپ با تخفیف
                </button>
                <button
                  onClick={() => openInvoice(false)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/75 transition-all hover:bg-white/10 hover:text-white"
                >
                  چاپ بدون تخفیف
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
