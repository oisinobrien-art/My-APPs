"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "./AppShell";
import { AppHeader } from "./AppHeader";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Tag } from "./Tag";
import { api, type PendingSite } from "@/lib/apiClient";

export function PickerScreen() {
  const router = useRouter();
  const [sites, setSites] = useState<PendingSite[] | null>(null);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .pendingSites()
      .then(({ sites }) => {
        setSites(sites);
        setSelected(Object.fromEntries(sites.map((s) => [s.id, true])));
      })
      .catch(() => setError("Couldn't load the sites from your last authorization. Try connecting again."));
  }, []);

  if (error) {
    return (
      <AppShell>
        <AppHeader />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, textAlign: "center" }}>
          <div className="wf-paragraph" style={{ color: "var(--fg-2)", marginBottom: 16 }}>{error}</div>
          <a href="/" style={{ fontSize: 13, fontWeight: 500 }}>Start over</a>
        </div>
      </AppShell>
    );
  }

  if (!sites) {
    return (
      <AppShell>
        <AppHeader />
        <div style={{ flex: 1 }} />
      </AppShell>
    );
  }

  const selectedIds = Object.keys(selected).filter((id) => selected[id]);
  const allOn = sites.length > 0 && sites.every((s) => selected[s.id]);
  const noneSelected = selectedIds.length === 0;

  return (
    <AppShell>
      <AppHeader />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <div style={{ padding: "24px 28px 16px", borderBottom: "1px solid var(--primary-border)" }}>
          <div className="wf-h5" style={{ margin: "0 0 4px", color: "var(--primary-text)" }}>
            Choose what to sync
          </div>
          <div className="wf-paragraph-sm" style={{ color: "var(--fg-2)", margin: 0 }}>
            We found {sites.length} site{sites.length === 1 ? "" : "s"} connected to your Webflow account.
          </div>
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: "16px 28px", display: "flex", flexDirection: "column", gap: 10 }}>
          {sites.map((site) => (
            <div
              key={site.id}
              onClick={() => setSelected((s) => ({ ...s, [site.id]: !s[site.id] }))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                border: "1px solid var(--primary-border)",
                borderRadius: 8,
                padding: "14px 16px",
                cursor: "pointer",
              }}
            >
              <Checkbox checked={!!selected[site.id]} onChange={() => setSelected((s) => ({ ...s, [site.id]: !s[site.id] }))} />
              <span style={{ width: 28, height: 28, borderRadius: 6, background: site.colorHex, flex: "none" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: "var(--primary-text)" }}>{site.siteName}</div>
                <div style={{ fontSize: 12, color: "var(--fg-3)" }}>{site.formCount} forms detected</div>
              </div>
              {site.hasRenameDetected && <Tag style={{ borderColor: "var(--wf-orange)", color: "var(--wf-orange)" }}>Rename detected</Tag>}
            </div>
          ))}
        </div>

        <div style={{ borderTop: "1px solid var(--primary-border)", padding: "16px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            onClick={() => setSelected(Object.fromEntries(sites.map((s) => [s.id, !allOn])))}
            style={{ fontSize: 13, color: "var(--primary-blue)", cursor: "pointer", fontWeight: 500 }}
          >
            {allOn ? "Deselect all" : "Select all"}
          </div>
          <Button
            style={{ width: 140, height: 40 }}
            disabled={noneSelected || submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                await api.confirmSiteSelection(selectedIds);
                router.push("/table");
              } catch {
                setError("Couldn't save your selection. Please try again.");
                setSubmitting(false);
              }
            }}
          >
            {submitting ? "Starting sync…" : "Continue"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
