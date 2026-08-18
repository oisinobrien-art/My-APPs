import "server-only";
import { cookies } from "next/headers";

/**
 * Scopes the Picker screen to "whichever sites came back on this
 * authorization" (per the product spec) rather than every site the user has
 * ever connected. Set once at the OAuth callback, read by the Picker
 * screen, cleared once the user confirms their selection.
 */
const PENDING_BATCH_COOKIE = "fv_pending_batch";
const PENDING_BATCH_MAX_AGE_SECONDS = 60 * 15;

export async function setPendingBatch(siteConnectionIds: string[]): Promise<void> {
  const store = await cookies();
  store.set(PENDING_BATCH_COOKIE, JSON.stringify(siteConnectionIds), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PENDING_BATCH_MAX_AGE_SECONDS,
  });
}

export async function getPendingBatch(): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(PENDING_BATCH_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export async function clearPendingBatch(): Promise<void> {
  const store = await cookies();
  store.delete(PENDING_BATCH_COOKIE);
}
