"use client";

import { WarningTriangleIcon } from "./icons";

export function RenameBanner({ mergedFormsCount, onDismiss }: { mergedFormsCount: number; onDismiss: () => void }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        background: "var(--wf-bg-orange)",
        borderBottom: "1px solid var(--primary-border)",
        padding: "12px 24px",
      }}
    >
      <WarningTriangleIcon />
      <div style={{ flex: 1, fontSize: 13, lineHeight: 1.5, color: "#7A3D00" }}>
        {mergedFormsCount} form{mergedFormsCount === 1 ? "" : "s"} were renamed after an update and used to show up
        as separate, empty-looking views. We&apos;ve grouped their submissions back together — look for the{" "}
        <b>and others</b> tag.
      </div>
      <div onClick={onDismiss} style={{ cursor: "pointer", color: "#7A3D00", fontSize: 13, flex: "none" }}>
        Dismiss
      </div>
    </div>
  );
}
