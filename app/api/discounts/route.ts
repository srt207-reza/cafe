import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function parseNumber(value: unknown) {
  if (value === "" || value === null || value === undefined) return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : Number.NaN;
}

export async function GET() {
  try {
    const discounts = await prisma.discount.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(discounts);
  } catch (error) {
    console.error("GET DISCOUNTS ERROR:", error);
    return jsonError("خطا در دریافت تخفیف‌ها", 500);
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { name, percentage, amount } = body as {
      name?: unknown;
      percentage?: unknown;
      amount?: unknown;
    };

    if (!name || typeof name !== "string" || !name.trim()) {
      return jsonError("نام تخفیف معتبر نیست");
    }

    const pct = parseNumber(percentage);
    const amt = parseNumber(amount);
    const hasPercent = pct !== null;
    const hasAmount = amt !== null;

    if (!hasPercent && !hasAmount) {
      return jsonError("درصد یا مبلغ تخفیف باید ارسال شود");
    }
    if (hasPercent && hasAmount) {
      return jsonError("تخفیف فقط می‌تواند درصدی یا مبلغی باشد، نه هر دو");
    }

    const data: { name: string; percentage?: number; amount?: number } = { name: name.trim() };

    if (hasPercent) {
      if (Number.isNaN(pct) || pct! < 0 || pct! > 100) {
        return jsonError("درصد تخفیف باید بین ۰ تا ۱۰۰ باشد");
      }
      data.percentage = Math.round(pct!);
    }

    if (hasAmount) {
      if (Number.isNaN(amt) || amt! < 0) {
        return jsonError("مبلغ تخفیف نمی‌تواند منفی باشد");
      }
      data.amount = Math.round(amt!);
    }

    const discount = await prisma.discount.create({ data });
    return NextResponse.json(discount, { status: 201 });
  } catch (error) {
    console.error("CREATE DISCOUNT ERROR:", error);
    return jsonError("خطا در ایجاد تخفیف", 500);
  }
}
