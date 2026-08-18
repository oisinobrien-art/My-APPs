import { NextResponse } from "next/server";
import { requireSessionUserId } from "@/lib/auth/session";
import { listUserSiteConnections } from "@/lib/db/scoped";
import { prisma } from "@/lib/db";
import { toErrorResponse } from "@/lib/apiError";

export async function GET() {
  try {
    const userId = await requireSessionUserId();
    const connections = await listUserSiteConnections(userId);
    const withFormCounts = await Promise.all(
      connections.map(async (connection) => {
        const [formCount, hasRenamedPending] = await Promise.all([
          prisma.form.count({ where: { siteConnectionId: connection.id, isArchived: false } }),
          prisma.formMatchSuggestion.count({ where: { siteConnectionId: connection.id, status: "PENDING" } }),
        ]);
        return { ...connection, formCount, hasRenameDetected: hasRenamedPending > 0 };
      })
    );
    return NextResponse.json({ sites: withFormCounts });
  } catch (error) {
    return toErrorResponse(error);
  }
}
