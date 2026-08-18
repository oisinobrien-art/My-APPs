"use client";

import { useState } from "react";
import { AppShell } from "./AppShell";
import { AppHeader } from "./AppHeader";
import { Button } from "./Button";
import { CheckCircleIcon, ListGlyphIcon } from "./icons";

const PERMISSIONS = ["Read your sites", "Read your forms", "Read form submissions"];

const ERROR_COPY: Record<string, string> = {
  invalid_state: "That connection attempt expired or looked tampered with. Please try again.",
  no_session: "Your session expired before Webflow could confirm the connection. Please try again.",
  no_sites_authorized: "No sites were authorized. Pick at least one site on Webflow's screen to continue.",
  connect_failed: "Something went wrong talking to Webflow. Please try again.",
  access_denied: "Webflow access was denied, so nothing was connected.",
};

export function ConnectScreen({ connectError, demoModeEnabled }: { connectError?: string; demoModeEnabled: boolean }) {
  const [connecting, setConnecting] = useState(false);

  return (
    <AppShell>
      <AppHeader />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 40,
          textAlign: "center",
          overflow: "auto",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "var(--wf-blue)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 24,
          }}
        >
          <ListGlyphIcon size={30} />
        </div>
        <div className="wf-h4" style={{ color: "var(--primary-text)", margin: "0 0 10px", maxWidth: 420 }}>
          Connect your Webflow account
        </div>
        <div className="wf-paragraph" style={{ color: "var(--fg-2)", maxWidth: 420, margin: "0 0 28px" }}>
          Form Vault reads your sites and form submissions so you can see every submission in one place — even
          after a form gets renamed.
        </div>

        {connectError && (
          <div
            style={{
              background: "var(--wf-bg-orange)",
              color: "#7A3D00",
              fontSize: 13,
              borderRadius: 8,
              padding: "10px 14px",
              maxWidth: 380,
              width: "100%",
              marginBottom: 20,
            }}
          >
            {ERROR_COPY[connectError] ?? "Something went wrong. Please try again."}
          </div>
        )}

        <div
          style={{
            textAlign: "left",
            border: "1px solid var(--primary-border)",
            borderRadius: 8,
            padding: "16px 20px",
            maxWidth: 380,
            width: "100%",
            marginBottom: 32,
          }}
        >
          <div className="wf-caption" style={{ color: "var(--fg-3)", marginBottom: 12 }}>
            This app will be able to
          </div>
          {PERMISSIONS.map((text) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", fontSize: 14, color: "var(--primary-text)" }}>
              <CheckCircleIcon />
              {text}
            </div>
          ))}
        </div>

        <Button
          style={{ width: 220 }}
          disabled={connecting}
          onClick={() => {
            setConnecting(true);
            window.location.href = "/api/auth/login";
          }}
        >
          {connecting ? "Connecting…" : "Connect with Webflow"}
        </Button>

        {demoModeEnabled && (
          <button
            onClick={() => {
              window.location.href = "/api/demo/login";
            }}
            style={{
              marginTop: 16,
              background: "none",
              border: "none",
              color: "var(--fg-3)",
              fontSize: 12,
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Reviewing this app for Webflow? Try the seeded demo instead
          </button>
        )}
      </div>
    </AppShell>
  );
}
