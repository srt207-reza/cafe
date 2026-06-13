import { prisma } from "@/lib/prisma";
import MenuManagementClient from "@/components/admin/MenuManagementClient";

export const dynamic = "force-dynamic";

export default async function MenuManagementPage() {
  try {
    const raw = await prisma.category.findMany({
      include: { items: { orderBy: { createdAt: "desc" } } },
      orderBy: { name: "asc" },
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
        ingredients: item.ingredients,
        categoryId: item.categoryId,
      })),
    }));

    return <MenuManagementClient categories={categories} />;
  } catch (error) {
    console.error("MENU MANAGEMENT PAGE ERROR:", error);
    return <MenuManagementClient categories={[]} />;
  }
}
