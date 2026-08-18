import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { listCanonicalGroupsForUser, listPendingMatchSuggestionsForUser, NotFoundError } from "@/lib/db/scoped";
import {
  confirmMatchSuggestion,
  mergeFormsIntoGroup,
  rejectMatchSuggestion,
  renameCanonicalGroup,
  unmergeForm,
} from "@/lib/canonicalGrouping";
import { toErrorResponse } from "@/lib/apiError";

/** Populates the filter drawer's "Form" dropdown and the rename-review panel — see docs for the confirm/reject/merge UI. */
export async function GET() {
  try {
    const userId = await requireSessionUserId();
    const [groups, suggestions] = await Promise.all([
      listCanonicalGroupsForUser(userId),
      listPendingMatchSuggestionsForUser(userId),
    ]);
    return NextResponse.json({ groups, suggestions });
  } catch (error) {
    return toErrorResponse(error);
  }
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("confirm"), suggestionId: z.string() }),
  z.object({ action: z.literal("reject"), suggestionId: z.string() }),
  z.object({ action: z.literal("rename"), groupId: z.string(), canonicalName: z.string().min(1).max(200) }),
  z.object({
    action: z.literal("merge"),
    siteConnectionId: z.string(),
    formIds: z.array(z.string()).min(2),
    canonicalName: z.string().min(1).max(200),
  }),
  z.object({ action: z.literal("unmerge"), siteConnectionId: z.string(), formId: z.string() }),
]);

/**
 * User-driven canonical grouping actions. Nothing here auto-merges without
 * this endpoint being called by an explicit user action in the UI — see
 * docs/PRODUCT_DECISIONS.md.
 */
export async function POST(request: Request) {
  try {
    const userId = await requireSessionUserId();
    const body = actionSchema.parse(await request.json());

    switch (body.action) {
      case "confirm": {
        await requireOwnedSuggestion(userId, body.suggestionId);
        await confirmMatchSuggestion(body.suggestionId);
        break;
      }
      case "reject": {
        await requireOwnedSuggestion(userId, body.suggestionId);
        await rejectMatchSuggestion(body.suggestionId);
        break;
      }
      case "rename": {
        await requireOwnedGroup(userId, body.groupId);
        await renameCanonicalGroup(body.groupId, body.canonicalName);
        break;
      }
      case "merge": {
        await requireOwnedSiteConnection(userId, body.siteConnectionId);
        await requireOwnedForms(userId, body.formIds);
        await mergeFormsIntoGroup(body.formIds, body.siteConnectionId, body.canonicalName);
        break;
      }
      case "unmerge": {
        await requireOwnedSiteConnection(userId, body.siteConnectionId);
        await requireOwnedForms(userId, [body.formId]);
        await unmergeForm(body.formId, body.siteConnectionId);
        break;
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}

async function requireOwnedSuggestion(userId: string, suggestionId: string) {
  const suggestion = await prisma.formMatchSuggestion.findFirst({
    where: { id: suggestionId, siteConnection: { userId } },
    select: { id: true },
  });
  if (!suggestion) throw new NotFoundError("Match suggestion");
}

async function requireOwnedGroup(userId: string, groupId: string) {
  const group = await prisma.canonicalFormGroup.findFirst({
    where: { id: groupId, siteConnection: { userId } },
    select: { id: true },
  });
  if (!group) throw new NotFoundError("Form group");
}

async function requireOwnedSiteConnection(userId: string, siteConnectionId: string) {
  const connection = await prisma.siteConnection.findFirst({
    where: { id: siteConnectionId, userId },
    select: { id: true },
  });
  if (!connection) throw new NotFoundError("Site connection");
}

async function requireOwnedForms(userId: string, formIds: string[]) {
  const count = await prisma.form.count({
    where: { id: { in: formIds }, siteConnection: { userId } },
  });
  if (count !== formIds.length) throw new NotFoundError("One or more forms");
}
