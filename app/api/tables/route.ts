import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  try {
    const tables = await prisma.table.findMany({ orderBy: { number: "asc" } });
    return NextResponse.json(tables);
  } catch (error) {
    console.error("GET TABLES ERROR:", error);
    return jsonError("خطا در دریافت میزها", 500);
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const rawNumber = (body as { number?: unknown }).number;
    const parsedNumber = typeof rawNumber === "number" ? rawNumber : Number(rawNumber);
    if (!Number.isFinite(parsedNumber)) {
      return jsonError("شماره میز معتبر نیست");
    }

    const number = Math.round(parsedNumber);
    if (number <= 0) return jsonError("شماره میز باید عددی مثبت باشد");

    const duplicated = await prisma.table.findUnique({ where: { number }, select: { id: true } });
    if (duplicated) return jsonError("این شماره میز قبلاً ثبت شده است");

    const table = await prisma.table.create({ data: { number } });
    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    console.error("CREATE TABLE ERROR:", error);
    return jsonError("خطا در ایجاد میز", 500);
  }
}
