import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const tables = await prisma.table.findMany({ orderBy: { number: "asc" } });
  return NextResponse.json(tables);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { number } = await req.json();
  const table = await prisma.table.create({ data: { number } });
  return NextResponse.json(table, { status: 201 });
}
