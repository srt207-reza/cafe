import { prisma } from "@/lib/prisma";
import TablesClient from "@/components/admin/TablesClient";

export const dynamic = "force-dynamic";

export default async function TablesPage() {
  try {
    const tables = await prisma.table.findMany({ orderBy: { number: "asc" } });
    return <TablesClient tables={tables.map((table) => ({ id: table.id, number: table.number }))} />;
  } catch (error) {
    console.error("TABLES PAGE ERROR:", error);
    return <TablesClient tables={[]} />;
  }
}
