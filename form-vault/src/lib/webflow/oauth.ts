import "server-only";
import { requireEnv } from "@/lib/env";
import type { WebflowTokenResponse } from "./types";

const AUTHORIZE_URL = "https://webflow.com/oauth/authorize";
const TOKEN_URL = "https://api.webflow.com/oauth/access_token";

// Least-privilege per Webflow's Marketplace Guidelines: only what the app
// actually reads, requested at site level (the account picks which site(s)
// to grant on Webflow's own authorization screen — Form Vault never asks
// for workspace-level access).
export const OAUTH_SCOPES = ["sites:read", "forms:read"] as const;

export function buildAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: requireEnv("WEBFLOW_CLIENT_ID"),
    redirect_uri: requireEnv("WEBFLOW_REDIRECT_URI"),
    scope: OAUTH_SCOPES.join(" "),
    state,
  });
  return `${AUTHORIZE_URL}?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string): Promise<WebflowTokenResponse> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: requireEnv("WEBFLOW_CLIENT_ID"),
      client_secret: requireEnv("WEBFLOW_CLIENT_SECRET"),
      code,
      grant_type: "authorization_code",
      redirect_uri: requireEnv("WEBFLOW_REDIRECT_URI"),
    }),
  });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Webflow token exchange failed (${response.status}): ${body}`);
  }
  return response.json() as Promise<WebflowTokenResponse>;
}

/**
 * Refreshes an access token using a refresh token, if Webflow issued one.
 * NOTE: at the time of writing, Webflow Data API v2 access tokens were
 * historically long-lived and this refresh flow may be a no-op for some
 * apps — confirm current token-expiry/refresh behavior against Webflow's
 * docs before depending on it. This function is only called when a
 * SiteConnection has both a refreshTokenEnc and a tokenExpiresAt in the
 * past — see src/lib/webflow/client.ts `getValidAccessToken`.
 */
export async function refreshAccessToken(refreshToken: string): Promise<WebflowTokenResponse> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: requireEnv("WEBFLOW_CLIENT_ID"),
      client_secret: requireEnv("WEBFLOW_CLIENT_SECRET"),
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Webflow token refresh failed (${response.status}): ${body}`);
  }
  return response.json() as Promise<WebflowTokenResponse>;
}
