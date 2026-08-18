import { NextResponse } from "next/server";
import { requireSessionUserId } from "@/lib/auth/session";
import { getPendingBatch } from "@/lib/auth/pendingBatch";
import { prisma } from "@/lib/db";
import { toErrorResponse } from "@/lib/apiError";

/** Powers the Picker screen: only the sites returned by the authorization the user just completed. */
export async function GET() {
  try {
    const userId = await requireSessionUserId();
    const pendingIds = await getPendingBatch();
    if (pendingIds.length === 0) {
      return NextResponse.json({ sites: [] });
    }

    const connections = await prisma.siteConnection.findMany({
      where: { id: { in: pendingIds }, userId },
      select: {
        id: true,
        siteName: true,
        colorHex: true,
        createdAt: true,
      },
    });

    const sites = await Promise.all(
      connections.map(async (connection) => {
        const [formCount, hasRenameDetected] = await Promise.all([
          prisma.form.count({ where: { siteConnectionId: connection.id, isArchived: false } }),
          prisma.formMatchSuggestion
            .count({ where: { siteConnectionId: connection.id, status: "PENDING" } })
            .then((count) => count > 0),
        ]);
        return { ...connection, formCount, hasRenameDetected };
      })
    );

    // Preserve the order the OAuth callback recorded the batch in.
    sites.sort((a, b) => pendingIds.indexOf(a.id) - pendingIds.indexOf(b.id));

    return NextResponse.json({ sites });
  } catch (error) {
    return toErrorResponse(error);
  }
}
