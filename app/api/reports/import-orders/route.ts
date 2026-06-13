import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const ORDER_STATUSES = ["PENDING", "PREPARING", "DONE", "CANCELLED"] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

type ImportRow = {
  orderId?: unknown;
  tableNumber?: unknown;
  status?: unknown;
  items?: unknown;
  discountName?: unknown;
  tax?: unknown;
  total?: unknown;
  createdAt?: unknown;
};

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function toEnglishDigits(value: string) {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  return value.replace(/[۰-۹]/g, (d) => String(persian.indexOf(d))).replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

function parseInteger(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  const normalized = toEnglishDigits(String(value)).replace(/[‌,\s,تومان]/g, "").replace(/[^0-9.-]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

function normalizeStatus(value: unknown): OrderStatus | null {
  if (!value) return "DONE";
  const raw = String(value).trim().toUpperCase();
  const fa = String(value).trim();

  if (ORDER_STATUSES.includes(raw as OrderStatus)) return raw as OrderStatus;
  if (["در انتظار", "انتظار", "PENDING"].includes(fa)) return "PENDING";
  if (["در حال آماده‌سازی", "در حال آماده سازی", "آماده‌سازی", "آماده سازی", "PREPARING"].includes(fa)) return "PREPARING";
  if (["تحویل داده شد", "تحویل داده شده", "انجام شده", "DONE"].includes(fa)) return "DONE";
  if (["لغو شد", "لغو شده", "CANCELLED", "CANCELED"].includes(fa)) return "CANCELLED";

  return null;
}

function parseDate(value: unknown) {
  if (!value) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;

  if (typeof value === "number") {
    // Excel serial date. Good enough for import files produced by SheetJS.
    const utcDays = Math.floor(value - 25569);
    const utcValue = utcDays * 86400;
    const dateInfo = new Date(utcValue * 1000);
    if (!Number.isNaN(dateInfo.getTime())) return dateInfo;
  }

  const normalized = toEnglishDigits(String(value)).replace(/[،]/g, ",").trim();
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function parseItems(value: unknown) {
  const text = String(value ?? "").trim();
  if (!text) return [];

  return text
    .split(/\s*[،;,|\n]+\s*/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const normalized = toEnglishDigits(chunk).replace(/×/g, "x");
      const match = normalized.match(/^(.*?)(?:\s*(?:x|\*)\s*|\s+-\s+)(\d+)$/i);
      if (!match) return { name: chunk.trim(), quantity: 1 };
      return {
        name: match[1].trim(),
        quantity: Math.max(1, Number.parseInt(match[2], 10) || 1),
      };
    });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json().catch(() => null);
    const rows = body?.rows;

    if (!Array.isArray(rows) || rows.length === 0) {
      return jsonError("هیچ ردیفی برای ورود اکسل ارسال نشده است");
    }

    const errors: string[] = [];
    let imported = 0;
    let skipped = 0;

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index] as ImportRow;
      const rowNumber = index + 2;

      const orderId = typeof row.orderId === "string" && row.orderId.trim() ? row.orderId.trim() : null;
      if (orderId) {
        const exists = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true } });
        if (exists) {
          skipped += 1;
          continue;
        }
      }

      const tableNumber = parseInteger(row.tableNumber);
      if (!tableNumber || tableNumber <= 0) {
        errors.push(`ردیف ${rowNumber}: شماره میز معتبر نیست`);
        continue;
      }

      const status = normalizeStatus(row.status);
      if (!status) {
        errors.push(`ردیف ${rowNumber}: وضعیت سفارش معتبر نیست`);
        continue;
      }

      const parsedItems = parseItems(row.items);
      if (!parsedItems.length) {
        errors.push(`ردیف ${rowNumber}: آیتم‌های سفارش خالی است`);
        continue;
      }

      const names = [...new Set(parsedItems.map((item) => item.name))];
      const menuItems = await prisma.menuItem.findMany({
        where: { name: { in: names } },
        select: { id: true, name: true, price: true },
      });
      const menuItemByName = new Map(menuItems.map((item) => [item.name, item]));
      const missing = names.filter((name) => !menuItemByName.has(name));
      if (missing.length) {
        errors.push(`ردیف ${rowNumber}: آیتم‌های زیر در منو پیدا نشدند: ${missing.join("، ")}`);
        continue;
      }

      const table = await prisma.table.upsert({
        where: { number: tableNumber },
        update: {},
        create: { number: tableNumber },
        select: { id: true },
      });

      const orderItems = parsedItems.map((item) => {
        const menuItem = menuItemByName.get(item.name)!;
        return {
          menuItemId: menuItem.id,
          quantity: item.quantity,
          price: menuItem.price,
        };
      });

      const computedTotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const importedTotal = parseInteger(row.total);
      const tax = parseInteger(row.tax);
      const createdAt = parseDate(row.createdAt);

      const discountName = String(row.discountName ?? "").trim();
      const discount = discountName && !["بدون", "بدون تخفیف", "-"].includes(discountName)
        ? await prisma.discount.findFirst({ where: { name: discountName }, select: { id: true } })
        : null;

      await prisma.order.create({
        data: {
          ...(orderId && { id: orderId }),
          tableId: table.id,
          status,
          total: importedTotal && importedTotal > 0 ? importedTotal : computedTotal,
          tax: tax ?? null,
          ...(createdAt && { createdAt }),
          ...(discount && { discount: { connect: { id: discount.id } } }),
          items: { create: orderItems },
        },
      });

      imported += 1;
    }

    return NextResponse.json({ imported, skipped, errors });
  } catch (error) {
    console.error("IMPORT ORDERS EXCEL ERROR:", error);
    return jsonError(error instanceof Error ? error.message : "خطا در ورود اکسل", 500);
  }
}
