import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/admin/DashboardClient";

export default async function DashboardPage() {
  const orders = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "PREPARING"] } },
    include: { table: true, items: { include: { menuItem: true } } },
    orderBy: { createdAt: "asc" },
  });

  return <DashboardClient initialOrders={orders.map(o => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map(i => ({
      ...i,
      menuItem: { name: i.menuItem.name }
    }))
  }))} />;
}
