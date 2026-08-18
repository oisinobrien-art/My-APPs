import { NextResponse } from "next/server";
import { isDemoModeEnabled } from "@/lib/env";
import { setSessionCookie } from "@/lib/auth/session";
import { seedDemoAccount } from "@/lib/demo/seedDemoAccount";

/**
 * Lets Webflow's Marketplace review team (or anyone locally) exercise the
 * Picker/Table screens without a real Webflow account. Gated behind
 * DEMO_MODE_ENABLED so it isn't reachable in a production deploy unless a
 * reviewer needs it — see docs/DATA_HANDLING.md.
 */
export async function GET(request: Request) {
  if (!isDemoModeEnabled()) {
    return NextResponse.json({ error: "Demo mode is disabled" }, { status: 404 });
  }
  const userId = await seedDemoAccount();
  await setSessionCookie(userId);
  return NextResponse.redirect(new URL("/table", request.url));
}
