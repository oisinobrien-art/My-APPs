import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/db";
import { requireEnv } from "@/lib/env";

/**
 * Form Vault's own multi-tenant identity. There is no password login — a
 * User is minted the first time a browser starts the "Connect with Webflow"
 * flow, and a signed httpOnly cookie ties that browser back to the same
 * User on every later request. Every piece of customer data (sites, forms,
 * submissions) hangs off SiteConnection.userId, which in turn traces back to
 * this cookie — see src/lib/db/scoped.ts for the query layer that enforces
 * the isolation this session identifies.
 *
 * Note on Webflow identity: Webflow's OAuth token doesn't expose the
 * authorizing user via a stable, documented "who am I" endpoint we could
 * verify against current docs from this environment (network access to
 * developers.webflow.com was unavailable while building this). Where the
 * callback *can* read an authorizing email back from Webflow, it re-links to
 * an existing User instead of minting a duplicate — see
 * src/lib/webflow/client.ts `introspectToken` and the callback route. Verify
 * that best-effort path against current docs before relying on it.
 */

const SESSION_COOKIE_NAME = "fv_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

function sign(payload: string): string {
  const secret = requireEnv("SESSION_SECRET");
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function buildCookieValue(userId: string): string {
  const payload = `${userId}.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

function verifyCookieValue(raw: string): string | null {
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [userId, issuedAt, signature] = parts;
  if (!userId || !issuedAt || !signature) return null;
  const expected = sign(`${userId}.${issuedAt}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

/** Reads the session cookie and confirms the User still exists. Does not create one. */
export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  const userId = verifyCookieValue(raw);
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  return user ? user.id : null;
}

/** Route-handler guard: throws a Response-shaped error API routes can catch and turn into a 401. */
export class UnauthorizedError extends Error {
  constructor() {
    super("Not authenticated");
    this.name = "UnauthorizedError";
  }
}

export async function requireSessionUserId(): Promise<string> {
  const userId = await getSessionUserId();
  if (!userId) throw new UnauthorizedError();
  return userId;
}

/** Sets the signed cookie for an existing user. Must run inside a Route Handler or Server Action. */
export async function setSessionCookie(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, buildCookieValue(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/** Returns the current session's user, creating a fresh first-party User + cookie if none exists yet. */
export async function getOrCreateSessionUserId(): Promise<string> {
  const existing = await getSessionUserId();
  if (existing) return existing;
  const user = await prisma.user.create({ data: {} });
  await setSessionCookie(user.id);
  return user.id;
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}
