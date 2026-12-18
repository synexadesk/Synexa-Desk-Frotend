// Demo numbers for the Overview page. They are made up but stay the same for the
// same assistant + period, so the page looks stable. Replace with the reports API later.

export const RANGES = [
  { id: "this_week", label: "This week" },
  { id: "last_week", label: "Last week" },
  { id: "last_7_days", label: "Last 7 days" },
  { id: "this_month", label: "This month" },
  { id: "last_month", label: "Last month" },
];

export interface OverviewData {
  handled: number;
  resolvedByCaptain: number;
  handedOff: number;
  closedWithTeam: number;
  reopened: number; // of the Captain-resolved ones, within 7 days
  stayedClosed: number;
  timeSavedMinutes: number;
  medianResolutionMinutes: number;
  messagesPerConversation: number;
  csatCaptain: number; // out of 5
  csatAssisted: number;
  csatHumans: number;
  handoffReasons: { label: string; value: number }[];
  trend: { label: string; handled: number; resolved: number }[];
}

// Small seeded random number generator → same input, same numbers
function seeded(seedText: string) {
  let seed = [...seedText].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function getOverview(assistantId: string, rangeId: string): OverviewData {
  const rand = seeded(`${assistantId}-${rangeId}`);
  const between = (min: number, max: number) => Math.round(min + rand() * (max - min));
  const isMonth = rangeId.includes("month");

  const handled = between(isMonth ? 600 : 140, isMonth ? 1100 : 260);
  const resolvedByCaptain = Math.round(handled * (0.52 + rand() * 0.2));
  const handedOff = Math.round(handled * (0.18 + rand() * 0.1));
  const closedWithTeam = handled - resolvedByCaptain - handedOff;
  const reopened = Math.round(resolvedByCaptain * (0.04 + rand() * 0.06));

  // Split the handoffs over the reasons
  const reasonLabels = ["Customer requested", "Missing knowledge", "Unsupported request", "Policy restriction", "Tool failure"];
  const weights = reasonLabels.map(() => rand() + 0.2);
  const total = weights.reduce((a, b) => a + b, 0);
  const handoffReasons = reasonLabels.map((label, i) => ({ label, value: Math.round((handedOff * weights[i]) / total) }));

  const dayLabels = ["6d ago", "5d ago", "4d ago", "3d ago", "2d ago", "Yesterday", "Today"];
  const trend = dayLabels.map((label) => {
    const day = between(Math.round(handled / 9), Math.round(handled / 5));
    return { label, handled: day, resolved: Math.round(day * (0.5 + rand() * 0.25)) };
  });

  return {
    handled,
    resolvedByCaptain,
    handedOff,
    closedWithTeam,
    reopened,
    stayedClosed: resolvedByCaptain - reopened,
    timeSavedMinutes: resolvedByCaptain * between(3, 5) * 2, // ~2 minutes per Captain reply
    medianResolutionMinutes: between(3, 25),
    messagesPerConversation: Math.round((2 + rand() * 2.5) * 10) / 10,
    csatCaptain: Math.round((4 + rand() * 0.9) * 10) / 10,
    csatAssisted: Math.round((3.8 + rand() * 0.9) * 10) / 10,
    csatHumans: Math.round((3.9 + rand() * 0.8) * 10) / 10,
    handoffReasons: handoffReasons.sort((a, b) => b.value - a.value),
    trend,
  };
}

/** 95 → "1h 35m", 2900 → "2d 0h" */
export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h`;
}
