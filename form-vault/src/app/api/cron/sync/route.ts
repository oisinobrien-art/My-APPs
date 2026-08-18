import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireEnv } from "@/lib/env";
import { syncSite } from "@/lib/sync/syncSite";

/**
 * Durable fallback for background sync — see docs/PRODUCT_DECISIONS.md for
 * why this app polls on an interval rather than registering Webflow
 * webhooks (short version: we couldn't verify the webhook scope/payload
 * contract for the `form_submission` event against current docs from this
 * environment, and least-privilege scoping was a hard requirement, so
 * polling is the safer default to ship). Point a scheduler (Vercel Cron,
 * a plain crontab curl, etc.) at this route on a `SYNC_INTERVAL_MINUTES`
 * cadence; see vercel.json for the Vercel Cron config this repo ships with.
 *
 * Runs sequentially rather than in parallel across sites to stay
 * comfortably under Webflow's per-token rate limits without needing a real
 * job queue for what's expected to be a handful of sites per tenant.
 */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${requireEnv("CRON_SECRET")}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const intervalMinutes = Number(process.env.SYNC_INTERVAL_MINUTES ?? "5");
  const staleBefore = new Date(Date.now() - intervalMinutes * 60 * 1000);

  const due = await prisma.siteConnection.findMany({
    where: {
      syncStatus: { in: ["READY", "ERROR"] },
      OR: [{ lastSyncedAt: null }, { lastSyncedAt: { lte: staleBefore } }],
    },
    select: { id: true },
  });

  const results: Array<{ siteConnectionId: string; ok: boolean; error?: string }> = [];
  for (const connection of due) {
    try {
      await syncSite(connection.id);
      results.push({ siteConnectionId: connection.id, ok: true });
    } catch (error) {
      results.push({
        siteConnectionId: connection.id,
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({ checked: due.length, results });
}
