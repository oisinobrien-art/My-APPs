import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth/session";
import { getPendingBatch } from "@/lib/auth/pendingBatch";
import { prisma } from "@/lib/db";
import { isDemoModeEnabled } from "@/lib/env";
import { ConnectScreen } from "@/components/ConnectScreen";

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ connect_error?: string }>;
}) {
  const userId = await getSessionUserId();
  if (userId) {
    const pendingBatch = await getPendingBatch();
    if (pendingBatch.length > 0) {
      redirect("/picker");
    }
    const connectionCount = await prisma.siteConnection.count({ where: { userId } });
    if (connectionCount > 0) {
      redirect("/table");
    }
  }

  const { connect_error } = await searchParams;
  return <ConnectScreen connectError={connect_error} demoModeEnabled={isDemoModeEnabled()} />;
}
