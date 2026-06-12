import { prisma } from "@/lib/prisma";
import TablesClient from "@/components/admin/TablesClient";

export const dynamic = "force-dynamic";

export default async function TablesPage() {
  const tables = await prisma.table.findMany({ orderBy: { number: "asc" } });
  return <TablesClient tables={tables} />;
}
