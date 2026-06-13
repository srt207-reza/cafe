import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: { items: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(categories);
  } catch (error) {
    console.error("GET CATEGORIES ERROR:", error);
    return jsonError("خطا در دریافت دسته‌بندی‌ها", 500);
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { name } = body as { name?: unknown };
    if (!name || typeof name !== "string" || !name.trim()) {
      return jsonError("نام دسته‌بندی معتبر نیست");
    }

    const category = await prisma.category.create({ data: { name: name.trim() } });
    return NextResponse.json({ ...category, items: [] }, { status: 201 });
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);
    return jsonError("خطا در ایجاد دسته‌بندی", 500);
  }
}
