import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import CustomerMenu from "@/components/customer/CustomerMenu";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;   // ← مهم: await کردن params

  const table = await prisma.table.findUnique({
    where: { id: tableId },
  });

  if (!table) {
    notFound();
  }

  const categories = await prisma.category.findMany({
    include: {
      items: {
        where: { available: true },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { name: "asc" },
  });

  return <CustomerMenu table={table} categories={categories} />;
}
