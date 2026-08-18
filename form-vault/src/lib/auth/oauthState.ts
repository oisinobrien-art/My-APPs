import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";

/** CSRF protection for the OAuth round trip: the callback must see the same value it handed to Webflow. */
const STATE_COOKIE = "fv_oauth_state";
const STATE_MAX_AGE_SECONDS = 60 * 10;

export async function createAndStoreOAuthState(): Promise<string> {
  const state = randomBytes(24).toString("hex");
  const store = await cookies();
  store.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: STATE_MAX_AGE_SECONDS,
  });
  return state;
}

export async function consumeOAuthState(receivedState: string | null): Promise<boolean> {
  const store = await cookies();
  const expected = store.get(STATE_COOKIE)?.value;
  store.delete(STATE_COOKIE);
  return !!expected && !!receivedState && expected === receivedState;
}
