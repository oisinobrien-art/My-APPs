"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "./AppShell";
import { AppHeader } from "./AppHeader";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Tag } from "./Tag";
import { RenameBanner } from "./RenameBanner";
import { FilterDrawer, type Filters } from "./FilterDrawer";
import { RenameReviewPanel } from "./RenameReviewPanel";
import { ManageSitesMenu } from "./ManageSitesMenu";
import { SearchIcon, FilterSlidersIcon, XSmallIcon } from "./icons";
import { buildCsv } from "@/lib/csv";
import { api, type CanonicalGroup, type ConnectedSite, type MatchSuggestion, type SubmissionRow } from "@/lib/apiClient";

const EMPTY_FILTERS: Filters = { query: "", canonicalGroupId: "all", siteConnectionId: "all", dateFrom: "", dateTo: "" };
const BANNER_DISMISSED_KEY = "fv_banner_dismissed";

export function TableScreen() {
  const [sites, setSites] = useState<ConnectedSite[]>([]);
  const [groups, setGroups] = useState<CanonicalGroup[]>([]);
  const [suggestions, setSuggestions] = useState<MatchSuggestion[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [totalForUser, setTotalForUser] = useState(0);
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(true); // default true until localStorage read, to avoid a flash
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setBannerDismissed(localStorage.getItem(BANNER_DISMISSED_KEY) === "true");
  }, []);

  const loadSitesAndGroups = useCallback(async () => {
    const [sitesRes, groupsRes] = await Promise.all([api.connectedSites(), api.canonicalGroups()]);
    setSites(sitesRes.sites);
    setGroups(groupsRes.groups);
    setSuggestions(groupsRes.suggestions);
  }, []);

  const loadSubmissions = useCallback(async (currentFilters: Filters) => {
    const params = new URLSearchParams();
    if (currentFilters.query) params.set("q", currentFilters.query);
    if (currentFilters.canonicalGroupId !== "all") params.set("formGroupId", currentFilters.canonicalGroupId);
    if (currentFilters.siteConnectionId !== "all") params.set("siteId", currentFilters.siteConnectionId);
    if (currentFilters.dateFrom) params.set("dateFrom", currentFilters.dateFrom);
    if (currentFilters.dateTo) params.set("dateTo", currentFilters.dateTo);
    const res = await api.submissions(params);
    setSubmissions(res.submissions);
    setTotalForUser(res.totalForUser);
    setTruncated(res.truncated);
  }, []);

  useEffect(() => {
    (async () => {
      await loadSitesAndGroups();
      await loadSubmissions(EMPTY_FILTERS);
      setLoading(false);
    })();
  }, [loadSitesAndGroups, loadSubmissions]);

  useEffect(() => {
    if (loading) return;
    loadSubmissions(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, loading]);

  // Background sync is asynchronous — poll while any site is still catching
  // up so the table/banner/picker-style status update without a manual
  // refresh. Stops itself once every site settles into READY/ERROR.
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    const anySyncing = sites.some((s) => s.syncStatus === "PENDING" || s.syncStatus === "SYNCING");
    if (anySyncing && !pollingRef.current) {
      pollingRef.current = setInterval(async () => {
        await loadSitesAndGroups();
        await loadSubmissions(filters);
      }, 4000);
    } else if (!anySyncing && pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      pollingRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sites]);

  const formOptions = useMemo(
    () => [{ value: "all", label: "All forms" }, ...[...groups].sort((a, b) => a.canonicalName.localeCompare(b.canonicalName)).map((g) => ({ value: g.id, label: g.canonicalName }))],
    [groups]
  );
  const siteOptions = useMemo(
    () => [{ value: "all", label: "All sites" }, ...sites.map((s) => ({ value: s.id, label: s.siteName }))],
    [sites]
  );
  const mergedFormsCount = useMemo(() => groups.filter((g) => g.forms.length > 1).length, [groups]);
  const hasActiveFilters =
    filters.canonicalGroupId !== "all" || filters.siteConnectionId !== "all" || !!filters.dateFrom || !!filters.dateTo;

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ label: string; onRemove: () => void }> = [];
    if (filters.canonicalGroupId !== "all") {
      const label = formOptions.find((o) => o.value === filters.canonicalGroupId)?.label ?? filters.canonicalGroupId;
      chips.push({ label: `Form: ${label}`, onRemove: () => setFilters((f) => ({ ...f, canonicalGroupId: "all" })) });
    }
    if (filters.siteConnectionId !== "all") {
      const label = siteOptions.find((o) => o.value === filters.siteConnectionId)?.label ?? filters.siteConnectionId;
      chips.push({ label: `Site: ${label}`, onRemove: () => setFilters((f) => ({ ...f, siteConnectionId: "all" })) });
    }
    if (filters.dateFrom || filters.dateTo) {
      chips.push({
        label: `Date: ${filters.dateFrom || "…"} to ${filters.dateTo || "…"}`,
        onRemove: () => setFilters((f) => ({ ...f, dateFrom: "", dateTo: "" })),
      });
    }
    return chips;
  }, [filters, formOptions, siteOptions]);

  const selectedVisible = submissions.filter((r) => selectedRowIds.has(r.id));
  const allVisibleSelected = submissions.length > 0 && submissions.every((r) => selectedRowIds.has(r.id));

  function toggleRow(id: string) {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllVisible() {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        submissions.forEach((r) => next.delete(r.id));
      } else {
        submissions.forEach((r) => next.add(r.id));
      }
      return next;
    });
  }

  function handleDismissBanner() {
    setBannerDismissed(true);
    localStorage.setItem(BANNER_DISMISSED_KEY, "true");
  }

  function handleDownload() {
    const rows = selectedVisible.length > 0 ? selectedVisible : submissions;
    if (rows.length === 0) return;
    const csv = buildCsv(
      rows.map((r) => ({
        formCanonicalName: r.formCanonicalName,
        siteName: r.siteName,
        submittedAt: r.submittedAt.slice(0, 10),
        name: r.name,
        email: r.email,
        message: r.message,
      }))
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "form-vault-submissions.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <AppShell>
        <AppHeader />
        <div style={{ flex: 1 }} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <AppHeader
        right={
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() => setReviewOpen(true)}
              style={
                suggestions.length > 0
                  ? { display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", border: "1px solid var(--wf-orange)", borderRadius: 4, background: "#fff", cursor: "pointer", fontSize: 12, color: "var(--wf-orange)" }
                  : { display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", border: "1px solid var(--primary-border)", borderRadius: 4, background: "#fff", cursor: "pointer", fontSize: 12, color: "var(--primary-text)" }
              }
            >
              {suggestions.length > 0 ? `Review renames (${suggestions.length})` : "Form groups"}
            </button>
            <ManageSitesMenu sites={sites} onChanged={loadSitesAndGroups} />
          </div>
        }
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, position: "relative" }}>
        {!bannerDismissed && mergedFormsCount > 0 && (
          <RenameBanner mergedFormsCount={mergedFormsCount} onDismiss={handleDismissBanner} />
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 24px", borderBottom: "1px solid var(--primary-border)" }}>
          <div style={{ position: "relative", flex: 1, maxWidth: 320 }}>
            <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }}>
              <SearchIcon />
            </span>
            <input
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search name, email, form…"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "9px 12px 9px 34px",
                border: "1px solid var(--primary-border)",
                borderRadius: 4,
                fontSize: 14,
                fontFamily: "var(--font-text)",
                color: "var(--primary-text)",
                outline: "none",
              }}
            />
          </div>
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", border: "1px solid var(--primary-border)", borderRadius: 4, background: "#fff", cursor: "pointer", fontSize: 14, fontFamily: "var(--font-text)", color: "var(--primary-text)" }}
          >
            <FilterSlidersIcon />
            Filters
            {hasActiveFilters && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--wf-blue)" }} />}
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ fontSize: 12, color: "var(--fg-3)" }}>
            Showing {submissions.length} of {totalForUser} submissions
            {truncated && " (showing first 10,000)"}
          </div>
          <Button size="small" style={{ width: 180 }} disabled={submissions.length === 0} onClick={handleDownload}>
            {selectedVisible.length > 0 ? `Download ${selectedVisible.length} selected` : `Download all ${submissions.length}`}
          </Button>
        </div>

        {activeFilterChips.length > 0 && (
          <div style={{ display: "flex", gap: 8, padding: "10px 24px 0", flexWrap: "wrap" }}>
            {activeFilterChips.map((chip) => (
              <div key={chip.label} style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--primary-bg-2)", borderRadius: 999, padding: "5px 10px 5px 12px", fontSize: 12, color: "var(--primary-text)" }}>
                {chip.label}
                <span onClick={chip.onRemove} style={{ cursor: "pointer", color: "var(--fg-3)", display: "flex" }}>
                  <XSmallIcon />
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ flex: 1, overflow: "auto", padding: "0 24px 24px" }}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, marginTop: 14 }}>
            <thead>
              <tr>
                <th style={{ width: 36, padding: "10px 8px", borderBottom: "1px solid var(--primary-border)", textAlign: "left" }}>
                  <Checkbox checked={allVisibleSelected} onChange={toggleSelectAllVisible} aria-label="Select all visible" />
                </th>
                {["Form", "Site", "Submitted", "Email", "Message"].map((label) => (
                  <th
                    key={label}
                    style={{
                      textAlign: "left",
                      padding: "10px 12px",
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      color: "var(--fg-3)",
                      fontWeight: 500,
                      borderBottom: "1px solid var(--primary-border)",
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {submissions.map((row) => (
                <tr key={row.id}>
                  <td style={{ padding: "11px 8px", borderBottom: "1px solid var(--primary-border)" }}>
                    <Checkbox checked={selectedRowIds.has(row.id)} onChange={() => toggleRow(row.id)} />
                  </td>
                  <td style={{ padding: "11px 12px", borderBottom: "1px solid var(--primary-border)", fontSize: 13, color: "var(--primary-text)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {row.formCanonicalName}
                      {row.merged && <Tag>and others</Tag>}
                    </div>
                  </td>
                  <td style={{ padding: "11px 12px", borderBottom: "1px solid var(--primary-border)", fontSize: 13, color: "var(--fg-2)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: row.siteColor, flex: "none" }} />
                      {row.siteName}
                    </div>
                  </td>
                  <td style={{ padding: "11px 12px", borderBottom: "1px solid var(--primary-border)", fontSize: 13, color: "var(--fg-2)" }}>
                    {row.submittedAt.slice(0, 10)}
                  </td>
                  <td style={{ padding: "11px 12px", borderBottom: "1px solid var(--primary-border)", fontSize: 13, color: "var(--fg-2)" }}>{row.email ?? "—"}</td>
                  <td
                    style={{
                      padding: "11px 12px",
                      borderBottom: "1px solid var(--primary-border)",
                      fontSize: 13,
                      color: "var(--fg-2)",
                      maxWidth: 220,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row.message || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {submissions.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--fg-3)" }}>
              <div style={{ fontSize: 14, marginBottom: 6, color: "var(--primary-text)" }}>No submissions match your filters</div>
              <div onClick={() => setFilters(EMPTY_FILTERS)} style={{ fontSize: 13, color: "var(--primary-blue)", cursor: "pointer" }}>
                Clear filters
              </div>
            </div>
          )}
        </div>

        {filtersOpen && (
          <FilterDrawer
            filters={filters}
            onChange={setFilters}
            onClose={() => setFiltersOpen(false)}
            formOptions={formOptions}
            siteOptions={siteOptions}
          />
        )}
      </div>

      {reviewOpen && (
        <RenameReviewPanel
          groups={groups}
          suggestions={suggestions}
          onClose={() => setReviewOpen(false)}
          onChanged={loadSitesAndGroups}
        />
      )}
    </AppShell>
  );
}
