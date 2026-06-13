import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import InvoiceClient from "@/components/admin/InvoiceClient";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ discount?: string }>;
}

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params, searchParams }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { id } = await params;
  const query = searchParams ? await searchParams : {};
  const includeDiscount = query.discount !== "0" && query.discount !== "false";

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      table: true,
      items: { include: { menuItem: true } },
      discount: true,
    },
  });

  if (!order) redirect("/dashboard");

  const orderForClient = {
    id: order.id,
    total: order.total,
    tax: order.tax ?? null,
    createdAt: order.createdAt.toISOString(),
    table: order.table ? { number: order.table.number } : null,
    discount: order.discount
      ? {
          name: order.discount.name,
          percentage: order.discount.percentage ?? null,
          amount: order.discount.amount ?? null,
        }
      : null,
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      price: item.price,
      menuItem: { name: item.menuItem.name },
    })),
  };

  return <InvoiceClient order={orderForClient} includeDiscount={includeDiscount} />;
}
