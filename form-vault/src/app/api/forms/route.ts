import { NextRequest, NextResponse } from "next/server";
import { requireSessionUserId } from "@/lib/auth/session";
import { listFormsForUser } from "@/lib/db/scoped";
import { toErrorResponse } from "@/lib/apiError";

/** Raw forms (optionally scoped to one site) with their canonical group — used by the rename-review / manual-merge UI. */
export async function GET(request: NextRequest) {
  try {
    const userId = await requireSessionUserId();
    const siteId = new URL(request.url).searchParams.get("siteId");
    const forms = await listFormsForUser(userId);
    const filtered = siteId ? forms.filter((f) => f.siteConnectionId === siteId) : forms;
    return NextResponse.json({ forms: filtered });
  } catch (error) {
    return toErrorResponse(error);
  }
}
