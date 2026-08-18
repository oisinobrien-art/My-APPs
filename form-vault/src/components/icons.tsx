/** Inline SVGs recreated from the design prototype's hand-drawn icon set (stroke-width 1.5-2.4, round caps/joins). */

export function ListGlyphIcon({ size = 14, color = "#fff" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M4 7h16M4 12h10M4 17h13" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flex: "none" }}>
      <circle cx="12" cy="12" r="9.25" fill="none" stroke="#146EF5" strokeWidth={1.5} />
      <path d="M8 12.3l2.6 2.6L16 9.2" fill="none" stroke="#146EF5" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckMarkIcon({ size = 12, opacity = 1 }: { size?: number; opacity?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ opacity }}>
      <path d="M5 13l4 4L19 7" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WarningTriangleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none", marginTop: 2 }}>
      <path d="M12 3l9 16H3z" fill="none" stroke="#B25B00" strokeWidth={1.7} strokeLinejoin="round" />
      <path d="M12 10v4M12 17h.01" stroke="#B25B00" strokeWidth={1.7} strokeLinecap="round" />
    </svg>
  );
}

export function SearchIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ color: "var(--fg-3)" }}>
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth={2} />
      <path d="M21 21l-4-4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function FilterSlidersIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M4 6h16M8 12h8M11 18h2" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function XSmallIcon({ size = 11 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
    </svg>
  );
}
