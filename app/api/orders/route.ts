import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const active = searchParams.get("active");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (active === "true") where.status = { in: ["PENDING", "PREPARING"] };
  if (from || to) {
    where.createdAt = {
      ...(from && { gte: new Date(from) }),
      ...(to && { lte: new Date(to) }),
    };
  }

  const orders = await prisma.order.findMany({
    where,
    include: { table: true, items: { include: { menuItem: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const { tableId, items } = await req.json();
  const total = items.reduce((s: number, i: { price: number; quantity: number }) => s + i.price * i.quantity, 0);

  const order = await prisma.order.create({
    data: {
      tableId,
      total,
      items: {
        create: items.map((i: { id: string; quantity: number; price: number }) => ({
          menuItemId: i.id,
          quantity: i.quantity,
          price: i.price,
        })),
      },
    },
  });
  return NextResponse.json(order, { status: 201 });
}
