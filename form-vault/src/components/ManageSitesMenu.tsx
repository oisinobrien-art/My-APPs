"use client";

import { useState } from "react";
import { api, type ConnectedSite } from "@/lib/apiClient";

const STATUS_LABEL: Record<ConnectedSite["syncStatus"], string> = {
  PENDING: "Waiting to sync",
  SYNCING: "Syncing…",
  READY: "Synced",
  ERROR: "Sync failed",
};

export function ManageSitesMenu({ sites, onChanged }: { sites: ConnectedSite[]; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{ background: "none", border: "1px solid var(--primary-border)", borderRadius: 4, fontSize: 12, padding: "5px 10px", cursor: "pointer", color: "var(--primary-text)" }}
      >
        Manage sites ({sites.length})
      </button>
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 9 }} onClick={() => setOpen(false)} />
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              right: 0,
              width: 280,
              background: "#fff",
              border: "1px solid var(--primary-border)",
              borderRadius: 8,
              boxShadow: "var(--shadow-lg)",
              zIndex: 10,
              padding: 8,
            }}
          >
            {sites.map((site) => (
              <div key={site.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 6px", borderBottom: "1px solid var(--primary-border)" }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: site.colorHex, flex: "none" }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: "var(--primary-text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {site.siteName}
                  </div>
                  <div style={{ fontSize: 11, color: site.syncStatus === "ERROR" ? "#B23B00" : "var(--fg-3)" }}>{STATUS_LABEL[site.syncStatus]}</div>
                </div>
                <button
                  disabled={disconnecting === site.id}
                  onClick={async () => {
                    if (!confirm(`Disconnect ${site.siteName}? This deletes all of its synced forms and submissions.`)) return;
                    setDisconnecting(site.id);
                    try {
                      await api.disconnectSite(site.id);
                      onChanged();
                    } finally {
                      setDisconnecting(null);
                    }
                  }}
                  style={{ background: "none", border: "none", color: "var(--fg-3)", fontSize: 11, cursor: "pointer" }}
                >
                  Disconnect
                </button>
              </div>
            ))}
            <a href="/api/auth/login" style={{ display: "block", fontSize: 12, padding: "8px 6px", color: "var(--primary-blue)" }}>
              + Connect another site
            </a>
          </div>
        </>
      )}
    </div>
  );
}
