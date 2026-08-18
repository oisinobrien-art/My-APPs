import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { UnauthorizedError } from "@/lib/auth/session";
import { NotFoundError } from "@/lib/db/scoped";

/** Central error->HTTP mapping so route handlers never accidentally leak stack traces or secrets in a 500 body. */
export function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  if (error instanceof NotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Invalid request", issues: error.issues }, { status: 400 });
  }
  console.error("[api] unhandled error", error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
