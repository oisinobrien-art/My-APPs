"use client";

import { useState } from "react";
import { api, type CanonicalGroup, type MatchSuggestion } from "@/lib/apiClient";
import { Button } from "./Button";

/**
 * The real "user-confirmable, not automatic" surface for canonical form
 * grouping. The design's 3 screens don't spec this UI (its rename banner
 * only narrates merges that already happened) — this panel is an addition
 * beyond the pixel spec, needed to satisfy the product requirement that
 * merges are confirmed by a person, plus "store the resulting canonical
 * mapping ... editable later from the UI." Flagged in the PR description.
 */
export function RenameReviewPanel({
  groups,
  suggestions,
  onClose,
  onChanged,
}: {
  groups: CanonicalGroup[];
  suggestions: MatchSuggestion[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({});
  const [selectedFormIds, setSelectedFormIds] = useState<Set<string>>(new Set());
  const [mergeNameDraft, setMergeNameDraft] = useState("");

  const groupsBySite = new Map<string, CanonicalGroup[]>();
  for (const group of groups) {
    const list = groupsBySite.get(group.siteConnectionId) ?? [];
    list.push(group);
    groupsBySite.set(group.siteConnectionId, list);
  }

  async function withBusy(id: string, fn: () => Promise<unknown>) {
    setBusyId(id);
    try {
      await fn();
      onChanged();
    } finally {
      setBusyId(null);
    }
  }

  function toggleFormSelection(formId: string) {
    setSelectedFormIds((prev) => {
      const next = new Set(prev);
      if (next.has(formId)) next.delete(formId);
      else next.add(formId);
      return next;
    });
  }

  const selectedForms = groups.flatMap((g) => g.forms).filter((f) => selectedFormIds.has(f.id));
  const canMerge = selectedForms.length >= 2 && new Set(selectedForms.map((f) => f.siteConnectionId)).size === 1;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(8,8,8,.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 520,
          maxHeight: "80vh",
          background: "#fff",
          borderRadius: 12,
          boxShadow: "var(--shadow-lg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--primary-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Manage form groups</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--fg-3)", fontSize: 13 }}>
            Close
          </button>
        </div>

        <div style={{ padding: 20, overflow: "auto", display: "flex", flexDirection: "column", gap: 20 }}>
          {suggestions.length > 0 && (
            <section>
              <div className="wf-caption" style={{ color: "var(--fg-3)", marginBottom: 10 }}>
                Detected renames — confirm or dismiss
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {suggestions.map((s) => (
                  <div key={s.id} style={{ border: "1px solid var(--primary-border)", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                    <div style={{ color: "var(--primary-text)", marginBottom: 2 }}>
                      <strong>{s.formA.displayName}</strong> ↔ <strong>{s.formB.displayName}</strong>
                    </div>
                    <div style={{ color: "var(--fg-3)", fontSize: 12, marginBottom: 8 }}>
                      {s.siteConnection.siteName} · {Math.round(s.similarity * 100)}% field match
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Button
                        size="small"
                        style={{ height: 28, padding: "0 10px", fontSize: 12 }}
                        disabled={busyId === s.id}
                        onClick={() => withBusy(s.id, () => api.confirmMatch(s.id))}
                      >
                        Same form — merge
                      </Button>
                      <button
                        disabled={busyId === s.id}
                        onClick={() => withBusy(s.id, () => api.rejectMatch(s.id))}
                        style={{ background: "none", border: "1px solid var(--primary-border)", borderRadius: 4, fontSize: 12, padding: "0 10px", height: 28, cursor: "pointer", color: "var(--fg-2)" }}
                      >
                        Not the same
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="wf-caption" style={{ color: "var(--fg-3)", marginBottom: 10 }}>
              Canonical form groups
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[...groupsBySite.entries()].map(([siteConnectionId, siteGroups]) => (
                <div key={siteConnectionId} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {siteGroups.map((group) => (
                    <div key={group.id} style={{ border: "1px solid var(--primary-border)", borderRadius: 8, padding: "10px 12px" }}>
                      <input
                        value={renameDrafts[group.id] ?? group.canonicalName}
                        onChange={(e) => setRenameDrafts((d) => ({ ...d, [group.id]: e.target.value }))}
                        onBlur={(e) => {
                          const value = e.target.value.trim();
                          if (value && value !== group.canonicalName) {
                            withBusy(group.id, () => api.renameGroup(group.id, value));
                          }
                        }}
                        style={{ fontSize: 13, fontWeight: 500, border: "none", outline: "none", width: "100%", marginBottom: 6, padding: 0 }}
                      />
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {group.forms.map((form) => (
                          <label key={form.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--fg-2)" }}>
                            <input
                              type="checkbox"
                              checked={selectedFormIds.has(form.id)}
                              onChange={() => toggleFormSelection(form.id)}
                            />
                            {form.displayName}
                            {group.forms.length > 1 && (
                              <button
                                onClick={() => withBusy(form.id, () => api.unmergeForm(siteConnectionId, form.id))}
                                style={{ marginLeft: "auto", background: "none", border: "none", color: "var(--primary-blue)", fontSize: 11, cursor: "pointer" }}
                              >
                                Split out
                              </button>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>

          {canMerge && (
            <section style={{ borderTop: "1px solid var(--primary-border)", paddingTop: 14 }}>
              <div className="wf-caption" style={{ color: "var(--fg-3)", marginBottom: 8 }}>
                Merge {selectedForms.length} selected forms
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  placeholder="Canonical name"
                  value={mergeNameDraft || selectedForms[0]?.displayName || ""}
                  onChange={(e) => setMergeNameDraft(e.target.value)}
                  style={{ flex: 1, padding: "8px 10px", border: "1px solid var(--primary-border)", borderRadius: 4, fontSize: 13 }}
                />
                <Button
                  size="small"
                  style={{ height: 34 }}
                  onClick={() =>
                    withBusy("__merge__", async () => {
                      await api.mergeForms(
                        selectedForms[0]!.siteConnectionId,
                        selectedForms.map((f) => f.id),
                        mergeNameDraft || selectedForms[0]!.displayName
                      );
                      setSelectedFormIds(new Set());
                      setMergeNameDraft("");
                    })
                  }
                >
                  Merge
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
