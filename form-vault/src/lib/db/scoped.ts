import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

/**
 * The only module allowed to query Form/Submission/CanonicalFormGroup data.
 * Every function here takes the caller's `userId` (from the session — see
 * src/lib/auth/session.ts) and threads it into the query itself, rather
 * than trusting a client-supplied siteConnectionId in isolation. Passing
 * another user's siteConnectionId/formId here returns "not found" or an
 * empty result, never another tenant's rows — see requireOwnedSiteConnection.
 */

export class NotFoundError extends Error {
  constructor(what: string) {
    super(`${what} not found`);
    this.name = "NotFoundError";
  }
}

const SITE_CONNECTION_SUMMARY_SELECT = {
  id: true,
  webflowSiteId: true,
  siteName: true,
  siteShortName: true,
  colorHex: true,
  syncStatus: true,
  lastSyncedAt: true,
  lastFullSyncAt: true,
  syncError: true,
  createdAt: true,
} satisfies Prisma.SiteConnectionSelect;

export function listUserSiteConnections(userId: string) {
  return prisma.siteConnection.findMany({
    where: { userId },
    select: SITE_CONNECTION_SUMMARY_SELECT,
    orderBy: { createdAt: "asc" },
  });
}

/** Throws NotFoundError rather than returning another tenant's row if siteConnectionId isn't owned by userId. */
export async function requireOwnedSiteConnection(userId: string, siteConnectionId: string) {
  const connection = await prisma.siteConnection.findFirst({
    where: { id: siteConnectionId, userId },
    select: SITE_CONNECTION_SUMMARY_SELECT,
  });
  if (!connection) throw new NotFoundError("Site connection");
  return connection;
}

export function listFormsForUser(userId: string) {
  return prisma.form.findMany({
    where: { siteConnection: { userId } },
    include: { canonicalGroup: true },
    orderBy: { displayName: "asc" },
  });
}

export function listCanonicalGroupsForUser(userId: string) {
  return prisma.canonicalFormGroup.findMany({
    where: { siteConnection: { userId } },
    include: { forms: { select: { id: true, displayName: true, siteConnectionId: true } } },
    orderBy: { canonicalName: "asc" },
  });
}

export function listPendingMatchSuggestionsForUser(userId: string) {
  return prisma.formMatchSuggestion.findMany({
    where: { siteConnection: { userId }, status: "PENDING" },
    include: {
      formA: { select: { id: true, displayName: true } },
      formB: { select: { id: true, displayName: true } },
      siteConnection: { select: { id: true, siteName: true } },
    },
    orderBy: { similarity: "desc" },
  });
}

export interface SubmissionFilters {
  query?: string;
  canonicalGroupId?: string;
  siteConnectionId?: string;
  dateFrom?: string; // yyyy-mm-dd
  dateTo?: string; // yyyy-mm-dd
}

const SUBMISSIONS_HARD_CAP = 10_000;

export async function queryScopedSubmissions(userId: string, filters: SubmissionFilters) {
  const where: Prisma.SubmissionWhereInput = {
    siteConnection: { userId },
  };

  if (filters.siteConnectionId) {
    where.siteConnectionId = filters.siteConnectionId;
  }
  if (filters.canonicalGroupId) {
    where.form = { canonicalGroupId: filters.canonicalGroupId };
  }
  if (filters.dateFrom || filters.dateTo) {
    where.submittedAt = {
      ...(filters.dateFrom ? { gte: new Date(`${filters.dateFrom}T00:00:00.000Z`) } : {}),
      ...(filters.dateTo ? { lte: new Date(`${filters.dateTo}T23:59:59.999Z`) } : {}),
    };
  }
  if (filters.query) {
    const q = filters.query;
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []),
      {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { message: { contains: q, mode: "insensitive" } },
          { form: { canonicalGroup: { canonicalName: { contains: q, mode: "insensitive" } } } },
          { form: { displayName: { contains: q, mode: "insensitive" } } },
        ],
      },
    ];
  }

  const [rows, totalForUser] = await Promise.all([
    prisma.submission.findMany({
      where,
      include: {
        form: { include: { canonicalGroup: true } },
        siteConnection: { select: { id: true, siteName: true, colorHex: true } },
      },
      orderBy: { submittedAt: "desc" },
      take: SUBMISSIONS_HARD_CAP + 1,
    }),
    prisma.submission.count({ where: { siteConnection: { userId } } }),
  ]);

  const truncated = rows.length > SUBMISSIONS_HARD_CAP;
  return {
    rows: truncated ? rows.slice(0, SUBMISSIONS_HARD_CAP) : rows,
    truncated,
    totalForUser,
  };
}
