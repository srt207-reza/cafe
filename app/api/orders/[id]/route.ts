import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const ORDER_STATUSES = ["PENDING", "PREPARING", "DONE", "CANCELLED"] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];
type RouteCtx = { params: Promise<{ id: string }> };

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function PATCH(req: Request, { params }: RouteCtx) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id } = await params;
    if (!id) return jsonError("شناسه سفارش ارسال نشده است");

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { status, discountId } = body as { status?: unknown; discountId?: unknown };
    const data: any = {};

    const currentOrder = await prisma.order.findUnique({ where: { id }, select: { id: true } });
    if (!currentOrder) return jsonError("سفارش پیدا نشد", 404);

    if (status !== undefined) {
      if (typeof status !== "string" || !ORDER_STATUSES.includes(status as OrderStatus)) {
        return jsonError("وضعیت نامعتبر است");
      }
      data.status = status;
    }

    if (discountId !== undefined) {
      if (discountId === "" || discountId === null) {
        data.discount = { disconnect: true };
      } else {
        if (typeof discountId !== "string") return jsonError("شناسه تخفیف نامعتبر است");
        const discount = await prisma.discount.findUnique({ where: { id: discountId }, select: { id: true } });
        if (!discount) return jsonError("تخفیف پیدا نشد", 404);
        data.discount = { connect: { id: discount.id } };
      }
    }

    if (Object.keys(data).length === 0) {
      return jsonError("هیچ فیلدی برای بروزرسانی ارسال نشده است");
    }

    const order = await prisma.order.update({
      where: { id },
      data,
      include: {
        table: true,
        items: { include: { menuItem: true } },
        discount: true,
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("UPDATE ORDER ERROR:", error);
    return jsonError(error instanceof Error ? error.message : "خطا در به‌روزرسانی سفارش", 500);
  }
}
