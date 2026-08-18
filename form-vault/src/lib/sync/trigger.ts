import "server-only";
import { after } from "next/server";
import { syncSite } from "./syncSite";

/**
 * Kicks off a sync without making the caller (OAuth callback, "start
 * syncing these sites" endpoint) wait for it. `after()` schedules the work
 * to run once the HTTP response has been sent, using the same
 * keep-the-function-alive mechanism as Vercel's `waitUntil` — this is the
 * "must run as a background job, not inline on page load" requirement.
 * It's a best-effort fast path: /api/cron/sync is the durable fallback that
 * picks up anything that gets interrupted (platform recycles the function,
 * local `next dev`, etc.) — see docs/PRODUCT_DECISIONS.md.
 */
export function triggerSiteSync(siteConnectionId: string): void {
  after(async () => {
    try {
      await syncSite(siteConnectionId);
    } catch (error) {
      // syncSite already persists the error onto SiteConnection/SyncJob for
      // the UI to surface; swallow here so an unhandled rejection doesn't
      // crash the server process.
      console.error(`[sync] site ${siteConnectionId} failed`, error);
    }
  });
}
