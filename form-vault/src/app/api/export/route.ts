import { NextRequest, NextResponse } from "next/server";
import { requireSessionUserId } from "@/lib/auth/session";
import { queryScopedSubmissions } from "@/lib/db/scoped";
import { buildCsv } from "@/lib/csv";
import { toErrorResponse } from "@/lib/apiError";

function paramOrUndefined(value: string | null): string | undefined {
  return value && value !== "all" && value.length > 0 ? value : undefined;
}

/**
 * Server-side CSV export applying the same filters as /api/submissions —
 * a scriptable/shareable complement to the table's own client-side
 * Blob-based download (which the UI uses for the common "download what's
 * currently on screen, or just my checked rows" case, reusing the
 * prototype's approach as-is per the spec).
 */
export async function GET(request: NextRequest) {
  try {
    const userId = await requireSessionUserId();
    const { searchParams } = new URL(request.url);

    const { rows } = await queryScopedSubmissions(userId, {
      query: paramOrUndefined(searchParams.get("q")),
      canonicalGroupId: paramOrUndefined(searchParams.get("formGroupId")),
      siteConnectionId: paramOrUndefined(searchParams.get("siteId")),
      dateFrom: paramOrUndefined(searchParams.get("dateFrom")),
      dateTo: paramOrUndefined(searchParams.get("dateTo")),
    });

    const csv = buildCsv(
      rows.map((row) => ({
        formCanonicalName: row.form.canonicalGroup?.canonicalName ?? row.form.displayName,
        siteName: row.siteConnection.siteName,
        submittedAt: row.submittedAt.toISOString().slice(0, 10),
        name: row.name,
        email: row.email,
        message: row.message,
      }))
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="form-vault-submissions.csv"',
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
