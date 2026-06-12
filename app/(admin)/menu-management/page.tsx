import { prisma } from "@/lib/prisma";
import MenuManagementClient from "@/components/admin/MenuManagementClient";

export default async function MenuManagementPage() {
  const raw = await prisma.category.findMany({
    include: { items: { orderBy: { createdAt: "desc" } } },
  });

  const categories = raw.map((cat) => ({
    id: cat.id,
    name: cat.name,
    items: cat.items.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description ?? undefined,
      price: item.price,
      available: item.available,
      imageUrl: item.imageUrl ?? undefined,
      ingredients: item.ingredients,categoryId: item.categoryId,
    })),
  }));

  return <MenuManagementClient categories={categories} />;
}
