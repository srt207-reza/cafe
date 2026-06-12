import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

async function guard() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function POST(req: Request) {
  const err = await guard();
  if (err) return err;
  const data = await req.json();
  const item = await prisma.menuItem.create({ data });
  return NextResponse.json(item, { status: 201 });
}

export async function PUT(req: Request) {
  const err = await guard();
  if (err) return err;
  const { id, ...data } = await req.json();
  const item = await prisma.menuItem.update({ where: { id }, data });
  return NextResponse.json(item);
}
