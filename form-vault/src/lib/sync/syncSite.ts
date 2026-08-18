import "server-only";
import { prisma } from "@/lib/db";
import { fetchForms, fetchFormSubmissionsPage, FORM_SUBMISSIONS_PAGE_SIZE, getValidAccessToken } from "@/lib/webflow/client";
import { deriveSubmissionFields } from "./deriveSubmissionFields";
import { toJsonInput } from "@/lib/db/json";
import { detectFormMatchSuggestions, ensureTrivialCanonicalGroups } from "@/lib/canonicalGrouping";

/**
 * Runs a full sync of one site's forms + all-time submissions. Called from
 * the OAuth callback right after a site is authorized, and from
 * /api/cron/sync on a schedule thereafter — see docs/PRODUCT_DECISIONS.md
 * for why every tick re-paginates fully rather than trying to resume from
 * lastSyncedAt (short version: the beta submissions endpoint's sort order
 * and cursor stability aren't something we could verify against live docs
 * in this environment, and re-paginating is correct-by-construction because
 * every upsert is keyed on Webflow's own submission id).
 *
 * This does real work across an `await` boundary, so it must be invoked
 * from a context that can outlive the HTTP response that triggered it (a
 * cron route handler, or `after()` — see /api/auth/callback and
 * /api/cron/sync) rather than a page render.
 */
export async function syncSite(siteConnectionId: string): Promise<void> {
  const job = await prisma.syncJob.create({
    data: { siteConnectionId, kind: "FULL", status: "RUNNING", startedAt: new Date() },
  });

  try {
    await prisma.siteConnection.update({
      where: { id: siteConnectionId },
      data: { syncStatus: "SYNCING", syncError: null },
    });

    const accessToken = await getValidAccessToken(siteConnectionId);
    const connection = await prisma.siteConnection.findUniqueOrThrow({ where: { id: siteConnectionId } });

    await syncForms(accessToken, connection.webflowSiteId, siteConnectionId);
    const submissionsSynced = await syncAllSubmissions(accessToken, connection.webflowSiteId, siteConnectionId, job.id);

    await ensureTrivialCanonicalGroups(siteConnectionId);
    await detectFormMatchSuggestions(siteConnectionId);

    await prisma.$transaction([
      prisma.syncJob.update({
        where: { id: job.id },
        data: { status: "DONE", finishedAt: new Date(), submissionsSynced },
      }),
      prisma.siteConnection.update({
        where: { id: siteConnectionId },
        data: { syncStatus: "READY", lastSyncedAt: new Date(), lastFullSyncAt: new Date() },
      }),
    ]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown sync error";
    await prisma.$transaction([
      prisma.syncJob.update({ where: { id: job.id }, data: { status: "ERROR", finishedAt: new Date(), error: message } }),
      prisma.siteConnection.update({ where: { id: siteConnectionId }, data: { syncStatus: "ERROR", syncError: message } }),
    ]);
    throw error;
  }
}

/**
 * Fetches + upserts just a site's forms (one cheap, unpaginated call per the
 * product spec) without touching submissions. Called eagerly right after
 * OAuth so the Picker screen can show real "{N} forms detected" counts and
 * "Rename detected" tags before the user confirms which sites to fully sync.
 */
export async function syncForms(accessToken: string, webflowSiteId: string, siteConnectionId: string): Promise<void> {
  const { forms } = await fetchForms(accessToken, webflowSiteId);
  for (const form of forms) {
    await prisma.form.upsert({
      where: { id: form.id },
      create: {
        id: form.id,
        siteConnectionId,
        displayName: form.displayName,
        fieldsSchema: toJsonInput(form.fields ?? {}),
        webflowCreatedOn: form.createdOn ? new Date(form.createdOn) : undefined,
        webflowUpdatedOn: form.lastUpdated ? new Date(form.lastUpdated) : undefined,
      },
      update: {
        displayName: form.displayName,
        fieldsSchema: toJsonInput(form.fields ?? {}),
        webflowUpdatedOn: form.lastUpdated ? new Date(form.lastUpdated) : undefined,
        isArchived: false,
      },
    });
  }

  // A form no longer returned by the API is treated as archived, not deleted —
  // its historical submissions must keep showing up in the unified table.
  const currentIds = forms.map((f) => f.id);
  await prisma.form.updateMany({
    where: { siteConnectionId, id: { notIn: currentIds.length > 0 ? currentIds : ["__none__"] } },
    data: { isArchived: true },
  });
}

async function syncAllSubmissions(
  accessToken: string,
  webflowSiteId: string,
  siteConnectionId: string,
  jobId: string
): Promise<number> {
  let offset = 0;
  let synced = 0;
  const knownFormIds = new Set(
    (await prisma.form.findMany({ where: { siteConnectionId }, select: { id: true } })).map((f) => f.id)
  );

  for (;;) {
    const page = await fetchFormSubmissionsPage(accessToken, webflowSiteId, offset, FORM_SUBMISSIONS_PAGE_SIZE);
    const submissions = page.formSubmissions ?? [];
    if (submissions.length === 0) break;

    for (const submission of submissions) {
      // Defensive: only persist submissions for forms we know about on this
      // site, in case the API ever returns a stray/archived formId.
      if (!knownFormIds.has(submission.formId)) continue;

      const derived = deriveSubmissionFields(submission.formResponse ?? {});
      await prisma.submission.upsert({
        where: { id: submission.id },
        create: {
          id: submission.id,
          formId: submission.formId,
          siteConnectionId,
          name: derived.name,
          email: derived.email,
          message: derived.message,
          dataJson: toJsonInput(submission.formResponse ?? {}),
          submittedAt: new Date(submission.dateSubmitted),
        },
        update: {
          name: derived.name,
          email: derived.email,
          message: derived.message,
          dataJson: toJsonInput(submission.formResponse ?? {}),
        },
      });
      synced += 1;
    }

    offset += submissions.length;
    await prisma.syncJob.update({ where: { id: jobId }, data: { cursorOffset: offset, submissionsSynced: synced } });

    const total = page.pagination?.total;
    if (submissions.length < FORM_SUBMISSIONS_PAGE_SIZE) break;
    if (typeof total === "number" && offset >= total) break;
  }

  return synced;
}
