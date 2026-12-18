"use client";

import { formatCurrency } from "@/lib/format";
import { useAccount } from "@/features/settings/hooks/useAccount";
import { useSelectedTicket } from "../hooks/useSelectedTicket";

// Right panel: who the customer is
export function CustomerCard() {
  const { customer } = useSelectedTicket();
  const { currency } = useAccount(); // Settings → Account settings → Currency
  if (!customer) return null;

  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-3 space-y-2">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Customer</h3>

      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-[13px] font-bold text-theme-text-primary">{customer.name}</span>
          {customer.isVip && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-[9px] font-bold leading-none">
              VIP
            </span>
          )}
        </div>
        {customer.email && <p className="text-[11px] text-theme-text-muted font-mono">{customer.email}</p>}
        {customer.phone && <p className="text-[11px] text-theme-text-muted font-mono">{customer.phone}</p>}
      </div>

      {/* More than one email (the customer told us another one in the chat): all of them, and which is looked up first */}
      {(customer.orderGroups?.length ?? 0) > 1 && (
        <div className="space-y-0.5">
          <span className="block text-[9.5px] uppercase font-semibold text-theme-text-dim">Emails</span>
          {customer.orderGroups!.map((group) => (
            <p key={group.email} className="flex items-center gap-1 text-[11px] text-theme-text-muted font-mono">
              <span className="truncate">{group.email}</span>
              {group.isDefault && <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold leading-none">default</span>}
              {group.verified && <span className="material-symbols-outlined text-[12px] text-emerald-600" title="Shopify has an order for this email">verified</span>}
            </p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-1 p-1.5 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
        <div>
          <span className="block text-[9.5px] uppercase font-semibold text-theme-text-dim">Orders</span>
          <span className="font-mono font-bold text-[11.5px] text-theme-text-primary">{customer.orders.length}</span>
        </div>
        <div className="border-l border-theme-border-subtle">
          <span className="block text-[9.5px] uppercase font-semibold text-theme-text-dim">Spent</span>
          <span className="font-mono font-bold text-[11.5px] text-theme-text-primary">{formatCurrency(customer.totalSpent, currency)}</span>
        </div>
      </div>
    </section>
  );
}
