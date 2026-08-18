import { NextResponse } from "next/server";
import { getOrCreateSessionUserId } from "@/lib/auth/session";
import { createAndStoreOAuthState } from "@/lib/auth/oauthState";
import { buildAuthorizeUrl } from "@/lib/webflow/oauth";
import { toErrorResponse } from "@/lib/apiError";

/** Entry point for "Connect with Webflow": mints a Form Vault session if needed, then redirects to Webflow's consent screen. */
export async function GET() {
  try {
    await getOrCreateSessionUserId();
    const state = await createAndStoreOAuthState();
    return NextResponse.redirect(buildAuthorizeUrl(state));
  } catch (error) {
    return toErrorResponse(error);
  }
}
