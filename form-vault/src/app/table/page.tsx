import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { TableScreen } from "@/components/TableScreen";

export default async function TablePage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/");

  const connectionCount = await prisma.siteConnection.count({ where: { userId } });
  if (connectionCount === 0) redirect("/");

  return <TableScreen />;
}
