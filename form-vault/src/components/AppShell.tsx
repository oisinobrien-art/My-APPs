import type { ReactNode } from "react";

/**
 * The design's prototype floats a 960x700 app panel over a mocked-up host
 * Webflow dashboard purely to show how an embedded app might look — that
 * chrome isn't real product surface, so it's dropped here. What's kept is
 * the panel itself: same rounded white card, same shadow, same internal
 * proportions, just filling a real standalone page instead of floating
 * over a fake background.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 960,
          height: "min(700px, calc(100dvh - 48px))",
          background: "#fff",
          borderRadius: 12,
          boxShadow: "var(--shadow-lg)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}
