import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSessionUserId, setSessionCookie } from "@/lib/auth/session";
import { consumeOAuthState } from "@/lib/auth/oauthState";
import { setPendingBatch } from "@/lib/auth/pendingBatch";
import { exchangeCodeForToken } from "@/lib/webflow/oauth";
import { fetchSites, introspectToken } from "@/lib/webflow/client";
import { encryptToken } from "@/lib/encryption";
import { colorForSiteId } from "@/lib/colors";
import { syncForms } from "@/lib/sync/syncSite";
import { detectFormMatchSuggestions, ensureTrivialCanonicalGroups } from "@/lib/canonicalGrouping";

function redirectWithError(request: NextRequest, reason: string) {
  const url = new URL("/", request.url);
  url.searchParams.set("connect_error", reason);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError) {
    return redirectWithError(request, oauthError);
  }
  if (!code || !(await consumeOAuthState(state))) {
    return redirectWithError(request, "invalid_state");
  }

  let userId: string;
  try {
    userId = await requireSessionUserId();
  } catch {
    return redirectWithError(request, "no_session");
  }

  try {
    const tokenResponse = await exchangeCodeForToken(code);
    userId = await reconcileAuthorizingIdentity(userId, tokenResponse.access_token);

    const { sites } = await fetchSites(tokenResponse.access_token);
    if (sites.length === 0) {
      return redirectWithError(request, "no_sites_authorized");
    }

    const tokenExpiresAt = tokenResponse.expires_in
      ? new Date(Date.now() + tokenResponse.expires_in * 1000)
      : null;

    const siteConnectionIds: string[] = [];
    for (const site of sites) {
      const connection = await prisma.siteConnection.upsert({
        where: { userId_webflowSiteId: { userId, webflowSiteId: site.id } },
        create: {
          userId,
          webflowSiteId: site.id,
          siteName: site.displayName,
          siteShortName: site.shortName,
          workspaceId: site.workspaceId,
          colorHex: colorForSiteId(site.id),
          accessTokenEnc: encryptToken(tokenResponse.access_token),
          refreshTokenEnc: tokenResponse.refresh_token ? encryptToken(tokenResponse.refresh_token) : null,
          tokenExpiresAt,
          scope: tokenResponse.scope ?? "sites:read forms:read",
          syncStatus: "PENDING",
        },
        update: {
          siteName: site.displayName,
          siteShortName: site.shortName,
          accessTokenEnc: encryptToken(tokenResponse.access_token),
          refreshTokenEnc: tokenResponse.refresh_token ? encryptToken(tokenResponse.refresh_token) : undefined,
          tokenExpiresAt,
          scope: tokenResponse.scope ?? "sites:read forms:read",
        },
      });
      siteConnectionIds.push(connection.id);

      // Cheap, unpaginated per the spec — safe to do inline so the Picker
      // screen can show real form counts and "Rename detected" tags. The
      // expensive, paginated submissions sync stays deferred (see
      // /api/sites/select) until the user confirms which sites to keep.
      try {
        await syncForms(tokenResponse.access_token, site.id, connection.id);
        await ensureTrivialCanonicalGroups(connection.id);
        await detectFormMatchSuggestions(connection.id);
      } catch (formSyncError) {
        console.error(`[oauth callback] forms preview sync failed for site ${site.id}`, formSyncError);
      }
    }

    await setPendingBatch(siteConnectionIds);
    return NextResponse.redirect(new URL("/picker", request.url));
  } catch (error) {
    console.error("[oauth callback] failed", error);
    return redirectWithError(request, "connect_failed");
  }
}

/**
 * Best-effort account de-duplication — see the caveat in
 * src/lib/auth/session.ts. If Webflow's token introspection response
 * exposes the authorizing user's email, we reuse an existing Form Vault
 * User with that email (moving the session cookie over and dropping the
 * fresh, still-empty user session/login minted) instead of creating a
 * second, disconnected identity for the same person. Any failure here is
 * swallowed — reconnecting the same Webflow account from a new browser
 * without this just means a second (correctly isolated) Form Vault account,
 * not a bug.
 */
async function reconcileAuthorizingIdentity(currentUserId: string, accessToken: string): Promise<string> {
  try {
    const introspection = await introspectToken(accessToken);
    const email = introspection.authorization?.authorizedUser?.email;
    if (!email) return currentUserId;

    const existingByEmail = await prisma.user.findUnique({ where: { webflowAuthorizerEmail: email } });
    if (existingByEmail && existingByEmail.id !== currentUserId) {
      await setSessionCookie(existingByEmail.id);
      const currentUserHasData = await prisma.siteConnection.count({ where: { userId: currentUserId } });
      if (currentUserHasData === 0) {
        await prisma.user.delete({ where: { id: currentUserId } }).catch(() => undefined);
      }
      return existingByEmail.id;
    }

    if (!existingByEmail) {
      await prisma.user.update({ where: { id: currentUserId }, data: { webflowAuthorizerEmail: email } });
    }
    return currentUserId;
  } catch (error) {
    console.warn("[oauth callback] token introspection unavailable, continuing with session-only identity", error);
    return currentUserId;
  }
}
