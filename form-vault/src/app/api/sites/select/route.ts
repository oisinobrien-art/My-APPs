import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSessionUserId } from "@/lib/auth/session";
import { getPendingBatch, clearPendingBatch } from "@/lib/auth/pendingBatch";
import { prisma } from "@/lib/db";
import { triggerSiteSync } from "@/lib/sync/trigger";
import { toErrorResponse } from "@/lib/apiError";

const bodySchema = z.object({
  siteConnectionIds: z.array(z.string()),
});

/**
 * Confirms the Picker screen's checkbox selection: sites left unchecked are
 * deleted outright (nothing was ever synced for them beyond the lightweight
 * forms preview, so there's nothing to retain — matches the "declined sites
 * store nothing" expectation from docs/DATA_HANDLING.md). Selected sites
 * kick off their first full submissions sync as a background job.
 */
export async function POST(request: Request) {
  try {
    const userId = await requireSessionUserId();
    const { siteConnectionIds } = bodySchema.parse(await request.json());

    const pendingIds = await getPendingBatch();
    const selected = siteConnectionIds.filter((id) => pendingIds.includes(id));
    const deselected = pendingIds.filter((id) => !selected.includes(id));

    if (deselected.length > 0) {
      await prisma.siteConnection.deleteMany({ where: { id: { in: deselected }, userId } });
    }

    const owned = await prisma.siteConnection.findMany({
      where: { id: { in: selected }, userId },
      select: { id: true },
    });
    for (const connection of owned) {
      triggerSiteSync(connection.id);
    }

    await clearPendingBatch();
    return NextResponse.json({ confirmed: owned.map((c) => c.id) });
  } catch (error) {
    return toErrorResponse(error);
  }
}
