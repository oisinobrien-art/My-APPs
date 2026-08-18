"use client";

import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "default" | "small";
  fullWidth?: boolean;
}

/** Recreates the DS `Button variant="primary"` used throughout the design (see README "Assets"). */
export function Button({ size = "default", fullWidth, style, disabled, children, ...rest }: ButtonProps) {
  const height = size === "small" ? 36 : 44;
  const fontSize = size === "small" ? 13 : 14;
  const padding = size === "small" ? "0 16px" : "0 20px";

  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        height,
        padding,
        width: fullWidth ? "100%" : undefined,
        border: "none",
        borderRadius: "var(--radius-input)",
        background: disabled ? "#8fb8f7" : "var(--wf-blue)",
        color: "#fff",
        fontSize,
        fontWeight: 500,
        fontFamily: "var(--font-text)",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        transition: "background-color 120ms ease",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = "var(--wf-blue-600)";
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = "var(--wf-blue)";
      }}
    >
      {children}
    </button>
  );
}
