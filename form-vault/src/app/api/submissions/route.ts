import { NextRequest, NextResponse } from "next/server";
import { requireSessionUserId } from "@/lib/auth/session";
import { queryScopedSubmissions } from "@/lib/db/scoped";
import { prisma } from "@/lib/db";
import { toErrorResponse } from "@/lib/apiError";

function paramOrUndefined(value: string | null): string | undefined {
  return value && value !== "all" && value.length > 0 ? value : undefined;
}

/**
 * Returns every submission matching the filters (no UI pagination — the
 * design's table scrolls a single long list, and "all submissions across
 * all time" needs to be a fast DB query per the spec, not something the
 * client paginates through). Capped at 10,000 rows (see
 * src/lib/db/scoped.ts) with `truncated: true` if a tenant's data exceeds
 * that, so nothing silently drops without the UI being able to say so.
 */
export async function GET(request: NextRequest) {
  try {
    const userId = await requireSessionUserId();
    const { searchParams } = new URL(request.url);

    const { rows, truncated, totalForUser } = await queryScopedSubmissions(userId, {
      query: paramOrUndefined(searchParams.get("q")),
      canonicalGroupId: paramOrUndefined(searchParams.get("formGroupId")),
      siteConnectionId: paramOrUndefined(searchParams.get("siteId")),
      dateFrom: paramOrUndefined(searchParams.get("dateFrom")),
      dateTo: paramOrUndefined(searchParams.get("dateTo")),
    });

    const submissions = rows.map((row) => ({
      id: row.id,
      formId: row.formId,
      formCanonicalName: row.form.canonicalGroup?.canonicalName ?? row.form.displayName,
      formCanonicalGroupId: row.form.canonicalGroupId,
      merged: false, // filled in below once we know each group's form count
      siteConnectionId: row.siteConnectionId,
      siteName: row.siteConnection.siteName,
      siteColor: row.siteConnection.colorHex,
      submittedAt: row.submittedAt.toISOString(),
      name: row.name,
      email: row.email,
      message: row.message,
    }));

    const groupIds = [...new Set(rows.map((r) => r.form.canonicalGroupId).filter((id): id is string => !!id))];
    const groupFormCounts = await getGroupFormCounts(groupIds);
    for (const submission of submissions) {
      submission.merged = submission.formCanonicalGroupId
        ? (groupFormCounts.get(submission.formCanonicalGroupId) ?? 0) > 1
        : false;
    }

    return NextResponse.json({ submissions, truncated, totalForUser });
  } catch (error) {
    return toErrorResponse(error);
  }
}

async function getGroupFormCounts(groupIds: string[]): Promise<Map<string, number>> {
  if (groupIds.length === 0) return new Map();
  const counts = await prisma.form.groupBy({
    by: ["canonicalGroupId"],
    where: { canonicalGroupId: { in: groupIds } },
    _count: { _all: true },
  });
  return new Map(counts.map((c) => [c.canonicalGroupId as string, c._count._all]));
}
