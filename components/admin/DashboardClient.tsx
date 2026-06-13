"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Clock,
  ChefHat,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Utensils,
  AlertTriangle,
  Sparkles,
  ReceiptText,
  Banknote,
  TimerReset,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import DropdownSelect from "@/components/ui/dropdown-select";

type Discount = {
  id: string;
  name: string;
  percentage: number | null;
  amount: number | null;
};

type Order = {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  table: { number: number };
  items: { id: string; quantity: number; price: number; menuItem: { name: string } }[];
  tax?: number | null;
  discount?: Discount | null;
};

const STATUS_CONFIG = {
  PENDING: {
    label: "در انتظار",
    icon: Clock,
    card: "border-amber-400/20 bg-amber-400/[0.055]",
    badge: "bg-amber-400/10 text-amber-200 border-amber-400/25",
    line: "from-amber-400/50",
    ring: "ring-amber-300/35",
  },
  PREPARING: {
    label: "در حال آماده‌سازی",
    icon: ChefHat,
    card: "border-sky-400/20 bg-sky-400/[0.055]",
    badge: "bg-sky-400/10 text-sky-200 border-sky-400/25",
    line: "from-sky-400/50",
    ring: "ring-sky-300/35",
  },
  DONE: {
    label: "تحویل داده شده",
    icon: CheckCircle2,
    card: "border-emerald-400/20 bg-emerald-400/[0.055]",
    badge: "bg-emerald-400/10 text-emerald-200 border-emerald-400/25",
    line: "from-emerald-400/50",
    ring: "ring-emerald-300/35",
  },
  CANCELLED: {
    label: "لغو شده",
    icon: XCircle,
    card: "border-red-400/20 bg-red-400/[0.055]",
    badge: "bg-red-400/10 text-red-200 border-red-400/25",
    line: "from-red-400/50",
    ring: "ring-red-300/35",
  },
} as const;

const cardVariants = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 14, scale: 0.97, transition: { duration: 0.2 } },
};

function timeAgo(date: string) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (diff < 1) return "همین الان";
  if (diff < 60) return `${diff} دقیقه پیش`;
  const hours = Math.floor(diff / 60);
  return hours < 24 ? `${hours} ساعت پیش` : `${Math.floor(hours / 24)} روز پیش`;
}

function discountAmount(order: Order) {
  if (!order.discount) return 0;
  if (order.discount.percentage && order.discount.percentage > 0) {
    return Math.round((order.total * order.discount.percentage) / 100);
  }
  if (order.discount.amount && order.discount.amount > 0) return Math.round(order.discount.amount);
  return 0;
}

function payableAmount(order: Order) {
  const base = Math.max(0, order.total - discountAmount(order));
  const tax = order.tax && order.tax > 0 ? Math.round((base * order.tax) / 100) : 0;
  return base + tax;
}

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-400" />
    </span>
  );
}

function AnimatedNumber({ value }: { value: number | string }) {
  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ opacity: 0, y: -14, rotateX: 45 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, y: 14, rotateX: -45 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  tone,
  delay = 0,
}: {
  label: string;
  value: number | string;
  helper?: string;
  icon: LucideIcon;
  tone: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-[1.65rem] border border-white/10 bg-white/[0.045] p-4 shadow-[0_16px_55px_rgba(0,0,0,0.2)] backdrop-blur-xl"
    >
      <div className={cn("absolute inset-0", tone)} />
      <div className="relative flex items-center gap-4">
        <motion.div
          whileHover={{ rotate: 8, scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/15"
        >
          <Icon className="h-5 w-5 text-white" />
        </motion.div>
        <div className="min-w-0">
          <p className="text-sm text-white/45">{label}</p>
          <p className="mt-1 truncate text-2xl font-black text-white">
            <AnimatedNumber value={value} />
          </p>
          {helper ? <p className="mt-1 truncate text-[11px] text-white/30">{helper}</p> : null}
        </div>
      </div>
    </motion.div>
  );
}

function OrderCard({
  order,
  discounts,
  updating,
  isNew,
  onUpdateStatus,
  onUpdateDiscount,
}: {
  order: Order;
  discounts: Discount[];
  updating: string | null;
  isNew: boolean;
  onUpdateStatus: (id: string, status: string) => void;
  onUpdateDiscount: (id: string, discountId: string) => void;
}) {
  const cfg = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.PENDING;
  const Icon = cfg.icon;
  const isUpdating = updating === order.id;
  const pay = payableAmount(order);
  const discount = discountAmount(order);

  return (
    <motion.div
      layout
      variants={cardVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], layout: { duration: 0.3 } }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={cn(
        "group relative overflow-visible rounded-[1.75rem] border p-4 shadow-[0_18px_60px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-shadow",
        cfg.card,
        isNew && cn("ring-2", cfg.ring)
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.13),transparent_46%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className={cn("absolute inset-x-5 top-0 h-px bg-gradient-to-l via-transparent to-transparent", cfg.line)} />

      <AnimatePresence>
        {isNew && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-1 text-[11px] font-bold text-black shadow-lg shadow-gold-500/30"
          >
            <Sparkles className="h-3 w-3" />
            جدید
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-white/45">سفارش فعال</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white">
              میز {order.table.number}
            </h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-white/30">
              <TimerReset className="h-3.5 w-3.5" />
              {timeAgo(order.createdAt)}
            </p>
          </div>

          <motion.span
            layout
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium",
              cfg.badge
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {cfg.label}
          </motion.span>
        </div>

        <div className="space-y-2 rounded-2xl border border-white/5 bg-black/15 p-3">
          {order.items.slice(0, 4).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-white">
                  {item.quantity}
                </span>
                <span className="truncate text-white/90">{item.menuItem.name}</span>
              </div>
              <span className="shrink-0 text-xs text-white/40">
                {(item.price * item.quantity).toLocaleString()} ت
              </span>
            </div>
          ))}
          {order.items.length > 4 ? (
            <p className="text-center text-xs text-white/30">+{order.items.length - 4} آیتم دیگر</p>
          ) : null}
        </div>

        <DropdownSelect
          label="تخفیف سفارش"
          placeholder="بدون تخفیف"
          value={order.discount?.id ?? ""}
          searchable={false}
          triggerClassName="rounded-2xl bg-black/15 py-2.5 shadow-none"
          panelClassName="rounded-2xl"
          options={[
            { value: "", label: "بدون تخفیف" },
            ...discounts.map((d) => ({
              value: d.id,
              label: d.name,
              hint:
                d.percentage !== null && d.percentage !== undefined && d.percentage > 0
                  ? `${d.percentage}% تخفیف`
                  : d.amount !== null && d.amount !== undefined && d.amount > 0
                    ? `${d.amount.toLocaleString()} تومان`
                    : undefined,
            })),
          ]}
          onChange={(next) => onUpdateDiscount(order.id, String(next))}
        />

        <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-sm">
          <div className="rounded-2xl bg-white/[0.04] p-3">
            <p className="text-xs text-white/35">جمع</p>
            <p className="mt-1 font-bold text-white">{order.total.toLocaleString()} ت</p>
          </div>
          <div className="rounded-2xl bg-gold-400/10 p-3">
            <p className="text-xs text-gold-100/55">قابل پرداخت</p>
            <p className="mt-1 font-black text-gold-300">{pay.toLocaleString()} ت</p>
          </div>
        </div>

        {discount > 0 ? (
          <p className="text-xs text-emerald-200/70">تخفیف اعمال‌شده: {discount.toLocaleString()} تومان</p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/orders/${order.id}/invoice`}
            target="_blank"
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 text-[13px] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ReceiptText className="h-4 w-4" />
            فاکتور
          </Link>

          {order.status === "PENDING" && (
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onUpdateStatus(order.id, "PREPARING")}
              disabled={isUpdating}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-sky-400/25 bg-sky-400/10 px-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <ChefHat className="h-4 w-4" />}
              آماده‌سازی
            </motion.button>
          )}

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onUpdateStatus(order.id, "DONE")}
            disabled={isUpdating}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-3 text-sm font-medium text-emerald-100 transition-colors hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            تحویل
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onUpdateStatus(order.id, "CANCELLED")}
            disabled={isUpdating}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/45 transition-colors hover:border-red-400/25 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function OrderColumn({
  title,
  subtitle,
  icon: Icon,
  orders,
  discounts,
  updating,
  highlightIds,
  onUpdateStatus,
  onUpdateDiscount,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  orders: Order[];
  discounts: Discount[];
  updating: string | null;
  highlightIds: Set<string>;
  onUpdateStatus: (id: string, status: string) => void;
  onUpdateDiscount: (id: string, discountId: string) => void;
}) {
  return (
    <section className="overflow-visible rounded-[2rem] border border-white/10 bg-white/[0.035] shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-gold-300">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-black text-white">{title}</h2>
            <p className="mt-0.5 text-xs text-white/35">{subtitle}</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/55">
          {orders.length} سفارش
        </span>
      </div>

      <div className="min-h-[18rem] space-y-4 p-3 md:p-4">
        <AnimatePresence mode="popLayout">
          {orders.length ? (
            orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                discounts={discounts}
                updating={updating}
                isNew={highlightIds.has(order.id)}
                onUpdateStatus={onUpdateStatus}
                onUpdateDiscount={onUpdateDiscount}
              />
            ))
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex min-h-[15rem] flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-white/10 bg-white/[0.02] text-center"
            >
              <Utensils className="h-8 w-8 text-white/15" />
              <p className="mt-3 text-sm text-white/40">در این ستون سفارشی نیست</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default function DashboardClient({
  initialOrders,
  initialError,
}: {
  initialOrders: Order[];
  initialError?: string;
}) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [updating, setUpdating] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(initialError ?? "");
  const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set());

  const knownIds = useRef<Set<string> | null>(null);
  const highlightTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const fetchOrders = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/orders?active=true");
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = data?.error || "خطا در دریافت سفارش‌ها";
        setLoadError(message);
        toast.error(message);
        return;
      }

      const nextOrders: Order[] = Array.isArray(data) ? data : [];
      setOrders(nextOrders);
      setLastRefresh(new Date());
      setLoadError("");

      if (knownIds.current === null) {
        knownIds.current = new Set(nextOrders.map((o) => o.id));
      } else {
        const fresh = nextOrders.filter((o) => !knownIds.current!.has(o.id));
        if (fresh.length > 0) {
          setHighlightIds((prev) => {
            const next = new Set(prev);
            fresh.forEach((o) => next.add(o.id));
            return next;
          });

          fresh.forEach((o) => {
            toast.success(`سفارش جدید از میز ${o.table.number} 🔔`);
            const timer = setTimeout(() => {
              setHighlightIds((prev) => {
                const next = new Set(prev);
                next.delete(o.id);
                return next;
              });
              highlightTimers.current.delete(o.id);
            }, 4500);
            highlightTimers.current.set(o.id, timer);
          });
        }
        knownIds.current = new Set(nextOrders.map((o) => o.id));
      }
    } catch (error) {
      console.error("FETCH ACTIVE ORDERS ERROR:", error);
      setLoadError("ارتباط با API سفارش‌ها برقرار نشد");
      toast.error("ارتباط با API سفارش‌ها برقرار نشد");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => {
      clearInterval(interval);
      highlightTimers.current.forEach((t) => clearTimeout(t));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function fetchDiscounts() {
      try {
        const res = await fetch("/api/discounts");
        if (res.ok) {
          const data: Discount[] = await res.json();
          setDiscounts(data);
        }
      } catch (error) {
        console.error("FETCH DISCOUNTS ERROR:", error);
      }
    }
    fetchDiscounts();
  }, []);

  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    setHighlightIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        if (status === "DONE") toast.success("سفارش تحویل داده شد ✓");
        if (status === "CANCELLED") toast.error("سفارش لغو شد");
        if (status === "PREPARING") toast.success("شروع آماده‌سازی");

        setOrders((prev) =>
          ["DONE", "CANCELLED"].includes(status)
            ? prev.filter((o) => o.id !== id)
            : prev.map((o) => (o.id === id ? { ...o, status } : o))
        );
        knownIds.current?.delete(id);
      } else {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || "به‌روزرسانی وضعیت انجام نشد");
      }
    } catch (error) {
      console.error("UPDATE STATUS ERROR:", error);
      toast.error("ارتباط با API سفارش برقرار نشد");
    } finally {
      setUpdating(null);
    }
  };

  const updateDiscount = async (id: string, discountId: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discountId }),
      });
      if (res.ok) {
        const updated: Order = await res.json();
        setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, discount: updated.discount ?? null } : o)));
        toast.success("تخفیف سفارش به‌روزرسانی شد");
      } else {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || "خطا در به‌روزرسانی تخفیف");
      }
    } catch (error) {
      console.error("UPDATE DISCOUNT ERROR:", error);
      toast.error("ارتباط با API تخفیف برقرار نشد");
    }
  };

  const pending = useMemo(() => orders.filter((o) => o.status === "PENDING"), [orders]);
  const preparing = useMemo(() => orders.filter((o) => o.status === "PREPARING"), [orders]);
  const activeRevenue = useMemo(() => orders.reduce((sum, order) => sum + payableAmount(order), 0), [orders]);
  const itemCount = useMemo(() => orders.reduce((sum, order) => sum + order.items.reduce((s, item) => s + item.quantity, 0), 0), [orders]);

  return (
    <div className="relative space-y-6 md:space-y-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.18),transparent_58%)]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/[0.045] p-5 shadow-[0_28px_95px_rgba(0,0,0,0.28)] backdrop-blur-xl md:p-7"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.12),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(245,200,92,0.14),transparent_42%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/15 px-3 py-1.5 text-xs text-white/60 backdrop-blur-md">
              <LiveDot />
              سفارشات زنده و عملیاتی
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                داشبورد سفارش‌ها
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-white/55 md:text-base">
                وضعیت صف، سفارش‌های در حال آماده‌سازی، تخفیف‌ها و چاپ فاکتور را از همین صفحه مدیریت کن.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:items-center">
            {/* <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-3 text-sm text-white/55">
              <p className="text-xs text-white/35">آخرین به‌روزرسانی</p>
              <p className="mt-1 font-bold text-white">{lastRefresh.toLocaleTimeString("fa-IR")}</p>
            </div> */}

            <motion.button
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={fetchOrders}
              disabled={isRefreshing}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-black transition-all hover:opacity-95 disabled:cursor-wait disabled:opacity-60"
            >
              <motion.span
                animate={isRefreshing ? { rotate: 360 } : { rotate: 0 }}
                transition={isRefreshing ? { duration: 0.8, repeat: Infinity, ease: "linear" } : { duration: 0.3 }}
              >
                <RefreshCw className="h-4 w-4" />
              </motion.span>
              به‌روزرسانی
            </motion.button>
          </div>
        </div>
      </motion.div>

      {loadError ? (
        <div className="flex items-start gap-3 rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100 shadow-[0_18px_70px_rgba(0,0,0,0.16)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
          <p className="leading-7 text-red-100/85">{loadError}</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="سفارش فعال"
          value={orders.length}
          helper={`${itemCount} آیتم در صف`}
          icon={ReceiptText}
          tone="bg-gradient-to-br from-gold-400/15 via-transparent to-transparent"
          delay={0.05}
        />
        <StatCard
          label="در انتظار"
          value={pending.length}
          helper="نیازمند شروع آماده‌سازی"
          icon={Clock}
          tone="bg-gradient-to-br from-amber-400/15 via-transparent to-transparent"
          delay={0.1}
        />
        <StatCard
          label="در حال آماده‌سازی"
          value={preparing.length}
          helper="در آشپزخانه یا بار"
          icon={ChefHat}
          tone="bg-gradient-to-br from-sky-400/15 via-transparent to-transparent"
          delay={0.15}
        />
        <StatCard
          label="مبلغ فعال"
          value={`${activeRevenue.toLocaleString()} ت`}
          helper="با مالیات و تخفیف"
          icon={Banknote}
          tone="bg-gradient-to-br from-emerald-400/15 via-transparent to-transparent"
          delay={0.2}
        />
      </div>

      {orders.length === 0 ? (
        <motion.div
          key="empty"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-10 text-center shadow-[0_20px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl md:p-16"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-white/5"
          >
            <Utensils className="h-10 w-10 text-white/20" />
          </motion.div>
          <p className="text-lg font-medium text-white/60">سفارش فعالی وجود ندارد</p>
          <p className="mt-1 text-sm text-white/25">سفارشات جدید اینجا نمایش داده می‌شوند</p>
        </motion.div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          <OrderColumn
            title="صف انتظار"
            subtitle="سفارش‌هایی که هنوز آماده‌سازی نشده‌اند"
            icon={Clock}
            orders={pending}
            discounts={discounts}
            updating={updating}
            highlightIds={highlightIds}
            onUpdateStatus={updateStatus}
            onUpdateDiscount={updateDiscount}
          />
          <OrderColumn
            title="در حال آماده‌سازی"
            subtitle="سفارش‌هایی که در جریان آماده‌سازی هستند"
            icon={ChefHat}
            orders={preparing}
            discounts={discounts}
            updating={updating}
            highlightIds={highlightIds}
            onUpdateStatus={updateStatus}
            onUpdateDiscount={updateDiscount}
          />
        </div>
      )}
    </div>
  );
}
