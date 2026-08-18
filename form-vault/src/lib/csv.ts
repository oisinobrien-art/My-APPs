/** Isomorphic (client + server) CSV helpers. Column order matches docs/README + the design spec: Form, Site, Submitted, Name, Email, Message. */
export interface CsvRow {
  formCanonicalName: string;
  siteName: string;
  submittedAt: string; // already formatted (yyyy-mm-dd) by the caller
  name: string | null;
  email: string | null;
  message: string | null;
}

const HEADER = ["Form", "Site", "Submitted", "Name", "Email", "Message"];

function escapeCsvValue(value: unknown): string {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export function buildCsv(rows: CsvRow[]): string {
  const lines = [HEADER.map(escapeCsvValue).join(",")];
  for (const row of rows) {
    lines.push(
      [row.formCanonicalName, row.siteName, row.submittedAt, row.name ?? "", row.email ?? "", row.message ?? ""]
        .map(escapeCsvValue)
        .join(",")
    );
  }
  return lines.join("\n");
}
