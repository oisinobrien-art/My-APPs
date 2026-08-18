import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth/session";
import { getPendingBatch } from "@/lib/auth/pendingBatch";
import { PickerScreen } from "@/components/PickerScreen";

export default async function PickerPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/");

  const pendingBatch = await getPendingBatch();
  if (pendingBatch.length === 0) redirect("/");

  return <PickerScreen />;
}
