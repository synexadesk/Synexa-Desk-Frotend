// How a currency code is written before an amount (Settings → Account settings → Currency)
const CURRENCY_SYMBOLS: Record<string, string> = { PKR: "Rs.", USD: "$", AED: "AED" };

/** 4500 → "Rs. 4,500". `currency` is a code ("PKR", "USD", from Shopify or the store's settings) or a symbol. */
export function formatCurrency(amount: number, currency: string = "PKR"): string {
  return `${CURRENCY_SYMBOLS[currency] ?? currency} ${amount.toLocaleString()}`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString();
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "Just now", "5m ago", "3h ago", "2d ago", then a short date. */
export function formatRelativeTime(date: string | Date, now: Date = new Date()): string {
  const diffSec = Math.round((now.getTime() - new Date(date).getTime()) / 1000);
  if (diffSec < 45) return "Just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(date).toLocaleDateString([], { month: "short", day: "numeric" });
}

/** "1h 20m left", "12m left" or "5m overdue". */
export function formatTimeLeft(date: string | Date, now: Date = new Date()): string {
  const diffMin = Math.round((new Date(date).getTime() - now.getTime()) / 60000);
  const abs = Math.abs(diffMin);
  const text = abs >= 60 ? `${Math.floor(abs / 60)}h ${abs % 60}m` : `${abs}m`;
  return diffMin >= 0 ? `${text} left` : `${text} overdue`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
