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
    if (!id) return jsonError("شناسه دسته‌بندی ارسال نشده است");

    const category = await prisma.category.findUnique({
      where: { id },
      select: { id: true, items: { select: { id: true } } },
    });

    if (!category) return jsonError("دسته‌بندی پیدا نشد", 404);

    const itemIds = category.items.map((item) => item.id);

    await prisma.$transaction(async (tx) => {
      if (itemIds.length > 0) {
        await tx.orderItem.deleteMany({ where: { menuItemId: { in: itemIds } } });
        await tx.menuItem.deleteMany({ where: { categoryId: id } });
      }
      await tx.category.delete({ where: { id } });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE CATEGORY ERROR:", error);
    return jsonError(error instanceof Error ? error.message : "خطا در حذف دسته‌بندی", 500);
  }
}
