import { ListGlyphIcon } from "./icons";
import { Tag } from "./Tag";
import type { ReactNode } from "react";

/** The 56px top bar from every screen in the design (README "Layout" for each screen references this implicitly via the shared app shell in the prototype markup). */
export function AppHeader({ right }: { right?: ReactNode }) {
  return (
    <div
      style={{
        height: 56,
        flex: "none",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 20px",
        borderBottom: "1px solid var(--primary-border)",
      }}
    >
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: 6,
          background: "var(--wf-blue)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: "none",
        }}
      >
        <ListGlyphIcon />
      </div>
      <div style={{ fontWeight: 600, fontSize: 15, color: "var(--primary-text)" }}>Form Vault</div>
      <Tag>Beta</Tag>
      <div style={{ flex: 1 }} />
      {right}
    </div>
  );
}
