import { NextResponse } from "next/server";
import { requireSessionUserId } from "@/lib/auth/session";
import { requireOwnedSiteConnection } from "@/lib/db/scoped";
import { prisma } from "@/lib/db";
import { toErrorResponse } from "@/lib/apiError";

/**
 * Full disconnect: deletes the SiteConnection, which cascades to every Form,
 * Submission, CanonicalFormGroup, FormMatchSuggestion, and SyncJob row for
 * that site (see prisma/schema.prisma onDelete: Cascade). This is the
 * "deletion on uninstall/disconnect" behavior documented in
 * docs/DATA_HANDLING.md — there is no soft-delete/undo.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSessionUserId();
    const { id } = await params;
    await requireOwnedSiteConnection(userId, id);
    await prisma.siteConnection.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
