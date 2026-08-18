import "server-only";
import { prisma } from "@/lib/db";
import { decryptToken, encryptToken } from "@/lib/encryption";
import { fetchWithBackoff } from "@/lib/rateLimit";
import { refreshAccessToken } from "./oauth";
import type {
  WebflowFormSubmissionsResponse,
  WebflowFormsResponse,
  WebflowSitesResponse,
  WebflowTokenIntrospection,
} from "./types";

const API_BASE = "https://api.webflow.com";

// Confirmed by the task spec; re-verify against current Data API v2 docs
// before shipping (see the caveat atop webflow/types.ts) in case this has
// moved out of beta to a stable /v2 path.
const FORM_SUBMISSIONS_PATH = (siteId: string) => `/beta/sites/${siteId}/form_submissions`;

export const FORM_SUBMISSIONS_PAGE_SIZE = 100; // documented max `limit`

async function webflowFetch<T>(accessToken: string, path: string, searchParams?: Record<string, string | number>): Promise<T> {
  const url = new URL(`${API_BASE}${path}`);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      url.searchParams.set(key, String(value));
    }
  }
  const response = await fetchWithBackoff(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Accept-Version": "2.0.0",
    },
  });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Webflow API ${path} failed (${response.status}): ${body}`);
  }
  return response.json() as Promise<T>;
}

export function fetchSites(accessToken: string): Promise<WebflowSitesResponse> {
  return webflowFetch<WebflowSitesResponse>(accessToken, "/v2/sites");
}

export function fetchForms(accessToken: string, siteId: string): Promise<WebflowFormsResponse> {
  return webflowFetch<WebflowFormsResponse>(accessToken, `/v2/sites/${siteId}/forms`);
}

export function fetchFormSubmissionsPage(
  accessToken: string,
  siteId: string,
  offset: number,
  limit: number = FORM_SUBMISSIONS_PAGE_SIZE
): Promise<WebflowFormSubmissionsResponse> {
  return webflowFetch<WebflowFormSubmissionsResponse>(accessToken, FORM_SUBMISSIONS_PATH(siteId), {
    offset,
    limit,
  });
}

/** Best-effort — see the caveat in src/lib/auth/session.ts. Wrap calls in try/catch. */
export function introspectToken(accessToken: string): Promise<WebflowTokenIntrospection> {
  return webflowFetch<WebflowTokenIntrospection>(accessToken, "/v2/token/introspect");
}

/**
 * Returns a usable access token for a SiteConnection, transparently
 * refreshing (and persisting the new encrypted token) if it's expired and a
 * refresh token is on file. If Webflow issued a non-expiring token (see the
 * caveat in oauth.ts), tokenExpiresAt stays null and this just decrypts and
 * returns the stored access token every time.
 */
export async function getValidAccessToken(siteConnectionId: string): Promise<string> {
  const connection = await prisma.siteConnection.findUniqueOrThrow({
    where: { id: siteConnectionId },
    select: { accessTokenEnc: true, refreshTokenEnc: true, tokenExpiresAt: true },
  });

  const isExpired = connection.tokenExpiresAt ? connection.tokenExpiresAt.getTime() <= Date.now() : false;

  if (isExpired && connection.refreshTokenEnc) {
    const refreshToken = decryptToken(connection.refreshTokenEnc);
    const refreshed = await refreshAccessToken(refreshToken);
    await prisma.siteConnection.update({
      where: { id: siteConnectionId },
      data: {
        accessTokenEnc: encryptToken(refreshed.access_token),
        refreshTokenEnc: refreshed.refresh_token ? encryptToken(refreshed.refresh_token) : connection.refreshTokenEnc,
        tokenExpiresAt: refreshed.expires_in ? new Date(Date.now() + refreshed.expires_in * 1000) : null,
      },
    });
    return refreshed.access_token;
  }

  return decryptToken(connection.accessTokenEnc);
}
