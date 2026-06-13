import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/admin/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  try {
    const orders = await prisma.order.findMany({
      where: { status: { in: ["PENDING", "PREPARING"] } },
      include: {
        table: true,
        items: { include: { menuItem: true } },
        discount: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return (
      <DashboardClient
        initialOrders={orders.map((order) => ({
          id: order.id,
          status: order.status,
          total: order.total,
          tax: order.tax ?? null,
          createdAt: order.createdAt.toISOString(),
          table: { number: order.table.number },
          items: order.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
            menuItem: { name: item.menuItem.name },
          })),
          discount: order.discount
            ? {
                id: order.discount.id,
                name: order.discount.name,
                percentage: order.discount.percentage ?? null,
                amount: order.discount.amount ?? null,
              }
            : null,
        }))}
      />
    );
  } catch (error) {
    console.error("DASHBOARD PAGE ERROR:", error);
    return <DashboardClient initialOrders={[]} initialError="خطا در دریافت سفارش‌های فعال. migration دیتابیس یا اتصال PostgreSQL را بررسی کن." />;
  }
}
