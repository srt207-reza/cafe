import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const admin = await prisma.admin.findFirst({ select: { username: true, taxRate: true } });
    if (!admin) return NextResponse.json({ username: "", taxRate: 0 });
    return NextResponse.json({ username: admin.username, taxRate: admin.taxRate ?? 0 });
  } catch (error) {
    console.error("GET SETTINGS ERROR:", error);
    return jsonError("خطا در دریافت تنظیمات", 500);
  }
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { username, password, taxRate } = body as {
      username?: unknown;
      password?: unknown;
      taxRate?: unknown;
    };

    const admin = await prisma.admin.findFirst({ select: { id: true } });
    if (!admin) return jsonError("ادمین پیدا نشد", 404);

    const data: { username?: string; password?: string; taxRate?: number } = {};

    if (username !== undefined) {
      if (typeof username !== "string" || !username.trim()) return jsonError("نام کاربری معتبر نیست");
      data.username = username.trim();
    }

    if (taxRate !== undefined) {
      const parsedTaxRate = typeof taxRate === "number" ? taxRate : Number(taxRate);
      if (!Number.isFinite(parsedTaxRate) || parsedTaxRate < 0 || parsedTaxRate > 100) {
        return jsonError("نرخ مالیات باید بین ۰ تا ۱۰۰ باشد");
      }
      data.taxRate = Math.round(parsedTaxRate);
    }

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.trim().length < 6) {
        return jsonError("رمز عبور باید حداقل ۶ کاراکتر باشد");
      }
      data.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(data).length === 0) return jsonError("هیچ فیلدی برای بروزرسانی ارسال نشده است");

    await prisma.admin.update({ where: { id: admin.id }, data });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("UPDATE SETTINGS ERROR:", error);
    return jsonError("خطا در ذخیره تنظیمات", 500);
  }
}
