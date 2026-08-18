"use client";

/** Thin typed fetch wrappers for the client components — no server-only imports here. */

export interface PendingSite {
  id: string;
  siteName: string;
  colorHex: string;
  formCount: number;
  hasRenameDetected: boolean;
}

export interface ConnectedSite {
  id: string;
  webflowSiteId: string;
  siteName: string;
  siteShortName: string | null;
  colorHex: string;
  syncStatus: "PENDING" | "SYNCING" | "READY" | "ERROR";
  lastSyncedAt: string | null;
  lastFullSyncAt: string | null;
  syncError: string | null;
  createdAt: string;
  formCount: number;
  hasRenameDetected: boolean;
}

export interface SubmissionRow {
  id: string;
  formId: string;
  formCanonicalName: string;
  formCanonicalGroupId: string | null;
  merged: boolean;
  siteConnectionId: string;
  siteName: string;
  siteColor: string;
  submittedAt: string;
  name: string | null;
  email: string | null;
  message: string | null;
}

export interface CanonicalGroup {
  id: string;
  canonicalName: string;
  siteConnectionId: string;
  forms: Array<{ id: string; displayName: string; siteConnectionId: string }>;
}

export interface MatchSuggestion {
  id: string;
  similarity: number;
  formA: { id: string; displayName: string };
  formB: { id: string; displayName: string };
  siteConnection: { id: string; siteName: string };
}

async function json<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  pendingSites: () => fetch("/api/sites/pending").then((r) => json<{ sites: PendingSite[] }>(r)),
  connectedSites: () => fetch("/api/sites").then((r) => json<{ sites: ConnectedSite[] }>(r)),
  confirmSiteSelection: (siteConnectionIds: string[]) =>
    fetch("/api/sites/select", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteConnectionIds }),
    }).then((r) => json<{ confirmed: string[] }>(r)),
  disconnectSite: (id: string) => fetch(`/api/sites/${id}`, { method: "DELETE" }).then((r) => json<{ ok: true }>(r)),
  submissions: (params: URLSearchParams) =>
    fetch(`/api/submissions?${params.toString()}`).then((r) =>
      json<{ submissions: SubmissionRow[]; truncated: boolean; totalForUser: number }>(r)
    ),
  canonicalGroups: () =>
    fetch("/api/canonical-groups").then((r) => json<{ groups: CanonicalGroup[]; suggestions: MatchSuggestion[] }>(r)),
  confirmMatch: (suggestionId: string) =>
    fetch("/api/canonical-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "confirm", suggestionId }),
    }).then((r) => json<{ ok: true }>(r)),
  rejectMatch: (suggestionId: string) =>
    fetch("/api/canonical-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", suggestionId }),
    }).then((r) => json<{ ok: true }>(r)),
  renameGroup: (groupId: string, canonicalName: string) =>
    fetch("/api/canonical-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rename", groupId, canonicalName }),
    }).then((r) => json<{ ok: true }>(r)),
  mergeForms: (siteConnectionId: string, formIds: string[], canonicalName: string) =>
    fetch("/api/canonical-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "merge", siteConnectionId, formIds, canonicalName }),
    }).then((r) => json<{ ok: true }>(r)),
  unmergeForm: (siteConnectionId: string, formId: string) =>
    fetch("/api/canonical-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unmerge", siteConnectionId, formId }),
    }).then((r) => json<{ ok: true }>(r)),
};
