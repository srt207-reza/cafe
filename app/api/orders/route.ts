import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const ORDER_STATUSES = ["PENDING", "PREPARING", "DONE", "CANCELLED"] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

type IncomingOrderItem = {
  id?: unknown;
  menuItemId?: unknown;
  quantity?: unknown;
};

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const active = searchParams.get("active");
    const fromRaw = searchParams.get("from");
    const toRaw = searchParams.get("to");
    const from = fromRaw ? new Date(fromRaw) : null;
    const to = toRaw ? new Date(toRaw) : null;

    if (from && Number.isNaN(from.getTime())) return jsonError("تاریخ شروع نامعتبر است");
    if (to && Number.isNaN(to.getTime())) return jsonError("تاریخ پایان نامعتبر است");

    const where: any = {};

    if (active === "true") {
      where.status = { in: ["PENDING", "PREPARING"] };
    } else if (status) {
      if (!ORDER_STATUSES.includes(status as OrderStatus)) {
        return jsonError("وضعیت سفارش نامعتبر است");
      }
      where.status = status;
    }

    if (from || to) {
      where.createdAt = {
        ...(from && { gte: from }),
        ...(to && { lte: to }),
      };
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        table: true,
        items: { include: { menuItem: true } },
        discount: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("GET ORDERS ERROR:", error);
    return jsonError(error instanceof Error ? error.message : "خطا در دریافت سفارش‌ها", 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return jsonError("بدنه درخواست معتبر نیست");
    }

    const { tableId, items, discountId } = body as {
      tableId?: unknown;
      items?: IncomingOrderItem[];
      discountId?: unknown;
    };

    if (!tableId || typeof tableId !== "string") {
      return jsonError("شناسه میز معتبر نیست");
    }

    const table = await prisma.table.findUnique({ where: { id: tableId }, select: { id: true } });
    if (!table) {
      return jsonError("میز انتخاب‌شده پیدا نشد", 404);
    }

    if (!Array.isArray(items) || items.length === 0) {
      return jsonError("آیتم‌های سفارش نامعتبر است");
    }

    const normalizedItems: { menuItemId: string; quantity: number }[] = [];
    for (const item of items) {
      const menuItemId = item?.id ?? item?.menuItemId;
      const quantity = Number(item?.quantity);

      if (!menuItemId || typeof menuItemId !== "string") {
        return jsonError("شناسه آیتم در سفارش نامعتبر است");
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return jsonError("تعداد آیتم در سفارش نامعتبر است");
      }

      normalizedItems.push({ menuItemId, quantity });
    }

    const uniqueMenuItemIds = [...new Set(normalizedItems.map((item) => item.menuItemId))];
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: uniqueMenuItemIds }, available: true },
      select: { id: true, price: true },
    });
    const menuItemById = new Map(menuItems.map((item) => [item.id, item]));

    const missingItem = uniqueMenuItemIds.find((id) => !menuItemById.has(id));
    if (missingItem) {
      return jsonError("یکی از آیتم‌های سفارش موجود یا فعال نیست", 400);
    }

    const orderItems = normalizedItems.map((item) => {
      const menuItem = menuItemById.get(item.menuItemId)!;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: menuItem.price,
      };
    });

    let discountConnect: { connect: { id: string } } | undefined;
    if (discountId) {
      if (typeof discountId !== "string") {
        return jsonError("شناسه تخفیف نامعتبر است");
      }
      const discount = await prisma.discount.findUnique({ where: { id: discountId }, select: { id: true } });
      if (!discount) {
        return jsonError("تخفیف انتخاب‌شده پیدا نشد", 404);
      }
      discountConnect = { connect: { id: discount.id } };
    }

    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const admin = await prisma.admin.findFirst({ select: { taxRate: true } });

    const order = await prisma.order.create({
      data: {
        tableId,
        total,
        tax: admin?.taxRate ?? null,
        ...(discountConnect && { discount: discountConnect }),
        items: { create: orderItems },
      },
      include: {
        table: true,
        items: { include: { menuItem: true } },
        discount: true,
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    return jsonError(error instanceof Error ? error.message : "خطا در ثبت سفارش", 500);
  }
}
