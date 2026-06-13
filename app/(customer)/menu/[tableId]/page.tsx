import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import CustomerMenu from "@/components/customer/CustomerMenu";

export const dynamic = "force-dynamic";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  try {
    const table = await prisma.table.findUnique({
      where: { id: tableId },
      select: { id: true, number: true },
    });

    if (!table) notFound();

    const rawCategories = await prisma.category.findMany({
      include: {
        items: {
          where: { available: true },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            imageUrl: true,
            ingredients: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    const categories = rawCategories.map((category) => ({
      id: category.id,
      name: category.name,
      items: category.items.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description ?? undefined,
        price: item.price,
        imageUrl: item.imageUrl ?? undefined,
        ingredients: item.ingredients,
      })),
    }));

    return <CustomerMenu table={table} categories={categories} />;
  } catch (error) {
    console.error("CUSTOMER MENU PAGE ERROR:", error);
    notFound();
  }
}
