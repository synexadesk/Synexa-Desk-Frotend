import type { Contact } from "@/types";
import type { ContactFields } from "./hooks/useContactStore";

const COLUMNS: (keyof ContactFields)[] = ["name", "email", "phone", "company", "city", "country"];

// One CSV line → cells (handles "quoted, values")
function splitLine(line: string) {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

// CSV text with a header row (name, email, phone, …) → rows.
// The backend decides which rows are usable (it needs a name, email or phone, and a real email) and counts the rest.
export function parseContactsCsv(text: string): { rows: ContactFields[]; invalid: number; error?: string } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], invalid: 0, error: "The file needs a header row and at least one contact." };
  const header = splitLine(lines[0]).map((h) => h.toLowerCase());
  if (!header.includes("name") || (!header.includes("email") && !header.includes("phone"))) {
    return { rows: [], invalid: 0, error: "The header row needs a name column and an email or phone column." };
  }
  const rows = lines.slice(1).map((line) => {
    const cells = splitLine(line);
    return Object.fromEntries(COLUMNS.map((col) => [col, cells[header.indexOf(col)] ?? ""])) as ContactFields;
  });
  return { rows, invalid: 0 };
}

// Contacts → CSV file the browser downloads
export function downloadContactsCsv(contacts: Contact[]) {
  const escape = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const csv = [[...COLUMNS, "labels"].join(","), ...contacts.map((c) => [...COLUMNS.map((col) => escape(c[col])), escape(c.labels.join(" "))].join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "contacts.csv";
  a.click();
  URL.revokeObjectURL(url);
}
