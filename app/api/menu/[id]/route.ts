import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type RouteCtx = { params: Promise<{ id: string }> };

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function DELETE(_req: Request, { params }: RouteCtx) {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id } = await params;
    if (!id) return jsonError("شناسه آیتم ارسال نشده است");

    const item = await prisma.menuItem.findUnique({ where: { id }, select: { id: true } });
    if (!item) return jsonError("آیتم پیدا نشد", 404);

    await prisma.$transaction([
      prisma.orderItem.deleteMany({ where: { menuItemId: id } }),
      prisma.menuItem.delete({ where: { id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE MENU ITEM ERROR:", error);
    return jsonError("خطا در حذف آیتم", 500);
  }
}
