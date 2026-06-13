import { prisma } from "@/lib/prisma";
import SettingsClient from "@/components/admin/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  try {
    const admin = await prisma.admin.findFirst({ select: { username: true, taxRate: true } });
    return <SettingsClient initialUsername={admin?.username ?? ""} initialTaxRate={admin?.taxRate ?? 0} />;
  } catch (error) {
    console.error("SETTINGS PAGE ERROR:", error);
    return <SettingsClient initialUsername="" initialTaxRate={0} />;
  }
}
