"use client";

import type { CSSProperties } from "react";
import { Button } from "./Button";

export interface Filters {
  query: string;
  canonicalGroupId: string; // 'all' or a group id
  siteConnectionId: string; // 'all' or a site connection id
  dateFrom: string;
  dateTo: string;
}

export function FilterDrawer({
  filters,
  onChange,
  onClose,
  formOptions,
  siteOptions,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClose: () => void;
  formOptions: Array<{ value: string; label: string }>;
  siteOptions: Array<{ value: string; label: string }>;
}) {
  return (
    <>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(8,8,8,.25)" }} />
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          width: 300,
          background: "#fff",
          borderLeft: "1px solid var(--primary-border)",
          boxShadow: "var(--shadow-lg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "18px 20px", borderBottom: "1px solid var(--primary-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--primary-text)" }}>Filters</div>
          <div
            onClick={() => onChange({ query: filters.query, canonicalGroupId: "all", siteConnectionId: "all", dateFrom: "", dateTo: "" })}
            style={{ fontSize: 12, color: "var(--primary-blue)", cursor: "pointer" }}
          >
            Clear all
          </div>
        </div>

        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 18, overflow: "auto", flex: 1 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "var(--primary-text)", marginBottom: 7 }}>Form</div>
            <select
              value={filters.canonicalGroupId}
              onChange={(e) => onChange({ ...filters, canonicalGroupId: e.target.value })}
              style={selectStyle}
            >
              {formOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "var(--primary-text)", marginBottom: 7 }}>Site</div>
            <select
              value={filters.siteConnectionId}
              onChange={(e) => onChange({ ...filters, siteConnectionId: e.target.value })}
              style={selectStyle}
            >
              {siteOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "var(--primary-text)", marginBottom: 7 }}>Date submitted</div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
                style={dateInputStyle}
              />
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
                style={dateInputStyle}
              />
            </div>
          </div>
        </div>

        <div style={{ padding: "16px 20px", borderTop: "1px solid var(--primary-border)" }}>
          <Button fullWidth style={{ height: 40 }} onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </>
  );
}

const selectStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 10px",
  border: "1px solid var(--primary-border)",
  borderRadius: 4,
  fontSize: 14,
  fontFamily: "var(--font-text)",
  color: "var(--primary-text)",
  background: "#fff",
};

const dateInputStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  boxSizing: "border-box",
  padding: "8px 8px",
  border: "1px solid var(--primary-border)",
  borderRadius: 4,
  fontSize: 13,
  fontFamily: "var(--font-text)",
  color: "var(--primary-text)",
};
