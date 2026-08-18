import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import type { WebflowFormField } from "@/lib/webflow/types";

/**
 * The core "rename bug" fix. Webflow gives a renamed form a brand-new
 * form_id, so its old submissions silently disappear from the per-form
 * dashboard view. We detect likely renames/duplicates by comparing form
 * *field schemas* (not names — the name is exactly what changed) across
 * forms on the same site, surface them to the user as a suggestion, and
 * only merge on explicit confirmation. Nothing here auto-merges.
 */

const SIMILARITY_THRESHOLD = 0.72;

function normalizeFieldSchema(fields: Record<string, WebflowFormField> | Prisma.JsonValue | null | undefined): Set<string> {
  if (!fields || typeof fields !== "object") return new Set();
  const names = new Set<string>();
  for (const [key, value] of Object.entries(fields as Record<string, WebflowFormField>)) {
    const label = (value?.displayName ?? key).trim().toLowerCase();
    const type = (value?.type ?? "").trim().toLowerCase();
    names.add(type ? `${label}::${type}` : label);
  }
  return names;
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function computeFormSimilarity(
  fieldsA: Prisma.JsonValue | null | undefined,
  fieldsB: Prisma.JsonValue | null | undefined
): number {
  return jaccardSimilarity(normalizeFieldSchema(fieldsA), normalizeFieldSchema(fieldsB));
}

/** Ensures every Form on a site belongs to some CanonicalFormGroup — defaulting to a trivial 1:1 group named after itself. */
export async function ensureTrivialCanonicalGroups(siteConnectionId: string): Promise<void> {
  const ungrouped = await prisma.form.findMany({
    where: { siteConnectionId, canonicalGroupId: null },
    select: { id: true, displayName: true },
  });
  for (const form of ungrouped) {
    const group = await prisma.canonicalFormGroup.create({
      data: { siteConnectionId, canonicalName: form.displayName },
    });
    await prisma.form.update({ where: { id: form.id }, data: { canonicalGroupId: group.id } });
  }
}

/**
 * Compares every pair of forms on a site that aren't already in the same
 * canonical group and don't already have a recorded suggestion (pending,
 * confirmed, or rejected — a rejected pair must never resurface), and
 * records a PENDING FormMatchSuggestion for pairs above the similarity
 * threshold. Call after ensureTrivialCanonicalGroups() during sync.
 */
export async function detectFormMatchSuggestions(siteConnectionId: string): Promise<number> {
  const forms = await prisma.form.findMany({
    where: { siteConnectionId, isArchived: false },
    select: { id: true, fieldsSchema: true, canonicalGroupId: true },
  });

  const existingPairs = await prisma.formMatchSuggestion.findMany({
    where: { siteConnectionId },
    select: { formAId: true, formBId: true },
  });
  const seenPairs = new Set(existingPairs.map((p) => pairKey(p.formAId, p.formBId)));

  let created = 0;
  for (let i = 0; i < forms.length; i++) {
    for (let j = i + 1; j < forms.length; j++) {
      const formA = forms[i]!;
      const formB = forms[j]!;
      if (formA.canonicalGroupId && formA.canonicalGroupId === formB.canonicalGroupId) continue;

      const [firstId, secondId] = formA.id < formB.id ? [formA.id, formB.id] : [formB.id, formA.id];
      if (seenPairs.has(pairKey(firstId, secondId))) continue;

      const similarity = computeFormSimilarity(formA.fieldsSchema, formB.fieldsSchema);
      if (similarity >= SIMILARITY_THRESHOLD) {
        await prisma.formMatchSuggestion.create({
          data: { siteConnectionId, formAId: firstId, formBId: secondId, similarity },
        });
        seenPairs.add(pairKey(firstId, secondId));
        created += 1;
      }
    }
  }
  return created;
}

function pairKey(a: string, b: string): string {
  return `${a}:${b}`;
}

/** Merges formB's group into formA's group (or vice versa), preferring the name of whichever side has more submissions. */
export async function confirmMatchSuggestion(suggestionId: string): Promise<void> {
  const suggestion = await prisma.formMatchSuggestion.findUniqueOrThrow({
    where: { id: suggestionId },
    include: { formA: true, formB: true },
  });

  const [countA, countB] = await Promise.all([
    prisma.submission.count({ where: { formId: suggestion.formAId } }),
    prisma.submission.count({ where: { formId: suggestion.formBId } }),
  ]);
  const winningForm = countA >= countB ? suggestion.formA : suggestion.formB;

  await mergeFormsIntoGroup(
    [suggestion.formAId, suggestion.formBId],
    suggestion.siteConnectionId,
    winningForm.displayName
  );

  await prisma.formMatchSuggestion.update({
    where: { id: suggestionId },
    data: { status: "CONFIRMED", resolvedAt: new Date() },
  });
}

export async function rejectMatchSuggestion(suggestionId: string): Promise<void> {
  await prisma.formMatchSuggestion.update({
    where: { id: suggestionId },
    data: { status: "REJECTED", resolvedAt: new Date() },
  });
}

/** Manual merge/rename entry point used by the canonical-groups API for user-driven grouping, independent of any detected suggestion. */
export async function mergeFormsIntoGroup(
  formIds: string[],
  siteConnectionId: string,
  canonicalName: string
): Promise<void> {
  if (formIds.length === 0) return;
  const existingGroupIds = new Set(
    (
      await prisma.form.findMany({
        where: { id: { in: formIds } },
        select: { canonicalGroupId: true },
      })
    )
      .map((f) => f.canonicalGroupId)
      .filter((id): id is string => !!id)
  );

  await prisma.$transaction(async (tx) => {
    const group = await tx.canonicalFormGroup.create({ data: { siteConnectionId, canonicalName } });
    await tx.form.updateMany({ where: { id: { in: formIds } }, data: { canonicalGroupId: group.id } });
    // Reassign any submissions/forms left in the old groups, then drop groups that are now empty.
    for (const oldGroupId of existingGroupIds) {
      const remaining = await tx.form.count({ where: { canonicalGroupId: oldGroupId } });
      if (remaining === 0) {
        await tx.canonicalFormGroup.delete({ where: { id: oldGroupId } });
      }
    }
  });
}

export async function renameCanonicalGroup(groupId: string, canonicalName: string): Promise<void> {
  await prisma.canonicalFormGroup.update({ where: { id: groupId }, data: { canonicalName } });
}

/** Splits a single form back out into its own trivial canonical group. */
export async function unmergeForm(formId: string, siteConnectionId: string): Promise<void> {
  const form = await prisma.form.findUniqueOrThrow({ where: { id: formId } });
  const previousGroupId = form.canonicalGroupId;

  await prisma.$transaction(async (tx) => {
    await tx.canonicalFormGroup.create({
      data: {
        siteConnectionId,
        canonicalName: form.displayName,
        forms: { connect: { id: formId } },
      },
    });
    if (previousGroupId) {
      const remaining = await tx.form.count({ where: { canonicalGroupId: previousGroupId } });
      if (remaining === 0) {
        await tx.canonicalFormGroup.delete({ where: { id: previousGroupId } });
      }
    }
  });
}
