// Demo numbers for reports until the backend sends real ones.
// Same input → same number, so the charts don't jump around on every render.

export function seeded(key: string) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000; // 0 … 1
}

// A whole number between min and max for this key
export const demoInt = (key: string, min: number, max: number) => Math.round(min + seeded(key) * (max - min));

// The usual metrics for one thing (an agent, a label, an inbox, a team) over `days`
export function demoMetrics(key: string, days: number) {
  const tickets = demoInt(`${key}-tickets`, 2, 9) * days;
  return {
    tickets,
    firstResponse: demoInt(`${key}-frt`, 4, 95), // minutes
    resolutionTime: demoInt(`${key}-rt`, 90, 1500), // minutes
    resolved: Math.round(tickets * (0.6 + seeded(`${key}-res`) * 0.35)),
  };
}

// Minutes → "45m", "3h 20m", "2d 4h"
export function duration(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ""}`;
  return `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h`;
}

// Rows of objects → CSV file the browser downloads
export function downloadCsv(fileName: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return;
  const escape = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
