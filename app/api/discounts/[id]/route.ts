import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type RouteCtx = { params: Promise<{ id: string }> };

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function parseNumber(value: unknown) {
  if (value === "" || value === null || value === undefined) return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : Number.NaN;
}

export async function PATCH(req: Request, { params }: RouteCtx) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id } = await params;
    const body = await req.json().catch(() => null);
    if (!id) return jsonError("شناسه تخفیف ارسال نشده است");
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { name, percentage, amount } = body as {
      name?: unknown;
      percentage?: unknown;
      amount?: unknown;
    };

    const data: { name?: string; percentage?: number | null; amount?: number | null } = {};
    if (typeof name === "string" && name.trim()) data.name = name.trim();

    const pct = parseNumber(percentage);
    const amt = parseNumber(amount);
    const hasPercent = pct !== null;
    const hasAmount = amt !== null;

    if (hasPercent && hasAmount) {
      return jsonError("تخفیف فقط می‌تواند درصدی یا مبلغی باشد، نه هر دو");
    }

    if (hasPercent) {
      if (Number.isNaN(pct) || pct! < 0 || pct! > 100) {
        return jsonError("درصد تخفیف باید بین ۰ تا ۱۰۰ باشد");
      }
      data.percentage = Math.round(pct!);
      data.amount = null;
    }

    if (hasAmount) {
      if (Number.isNaN(amt) || amt! < 0) {
        return jsonError("مبلغ تخفیف نمی‌تواند منفی باشد");
      }
      data.amount = Math.round(amt!);
      data.percentage = null;
    }

    if (Object.keys(data).length === 0) return jsonError("هیچ فیلدی برای بروزرسانی ارسال نشده است");

    const exists = await prisma.discount.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return jsonError("تخفیف پیدا نشد", 404);

    const discount = await prisma.discount.update({ where: { id }, data });
    return NextResponse.json(discount);
  } catch (error) {
    console.error("UPDATE DISCOUNT ERROR:", error);
    return jsonError("خطا در بروزرسانی تخفیف", 500);
  }
}

export async function DELETE(_req: Request, { params }: RouteCtx) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id } = await params;
    if (!id) return jsonError("شناسه تخفیف ارسال نشده است");

    const exists = await prisma.discount.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return jsonError("تخفیف پیدا نشد", 404);

    await prisma.$transaction([
      prisma.order.updateMany({ where: { discountId: id }, data: { discountId: null } }),
      prisma.discount.delete({ where: { id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE DISCOUNT ERROR:", error);
    return jsonError("خطا در حذف تخفیف", 500);
  }
}
