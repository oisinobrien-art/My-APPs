"use client";

import { CheckMarkIcon } from "./icons";

interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  size?: number;
  "aria-label"?: string;
}

/** Recreates the prototype's CHECKED_STYLE / UNCHECKED_STYLE custom checkbox. */
export function Checkbox({ checked, onChange, size = 16, ...rest }: CheckboxProps) {
  return (
    <span
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onChange();
        }
      }}
      style={{
        width: size,
        height: size,
        borderRadius: 4,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flex: "none",
        background: checked ? "#146EF5" : "#fff",
        border: checked ? "1.5px solid #146EF5" : "1.5px solid #C6C6C6",
      }}
      {...rest}
    >
      <CheckMarkIcon size={size === 16 ? 12 : 11} opacity={checked ? 1 : 0} />
    </span>
  );
}
