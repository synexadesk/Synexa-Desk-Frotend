"use client";

import React from "react";

export function AnalyticsDashboard() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-theme-canvas select-none">
      {/* Top Banner */}
      <div className="bg-theme-card border border-theme-border-rim rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-theme-subtle border border-theme-border-rim flex items-center justify-center text-theme-text-primary font-bold shadow-sm">
              <span className="material-symbols-outlined text-[26px]">bar_chart</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-theme-text-primary">
                  Customer Operations &amp; AI Analytics
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold">
                  Last 30 Days
                </span>
              </div>
              <p className="text-[12px] text-theme-text-muted mt-0.5">
                Real-time throughput telemetry, SLA breaches, intent clustering, and agent metrics.
              </p>
            </div>
          </div>
        </div>

        {/* 5 KPI Stat Cards */}
        <div className="grid grid-cols-5 gap-3 pt-2 border-t border-theme-border-subtle">
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Inbound Tickets
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              1,428
            </span>
            <span className="text-[10px] text-emerald-500 block font-medium mt-0.5">
              ↑ 12.4% vs last week
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              AI Auto-Resolution
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              78.4%
            </span>
            <span className="text-[10px] text-emerald-500 block font-medium mt-0.5">
              ↑ 4.2% efficiency
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Avg First Response
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              42s
            </span>
            <span className="text-[10px] text-emerald-500 block font-medium mt-0.5">
              Target: &lt; 60s
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Customer CSAT
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              96.2%
            </span>
            <span className="text-[10px] text-emerald-500 block font-medium mt-0.5">
              4.8 / 5.0 Stars
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Revenue Handled
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              Rs. 29.7M
            </span>
            <span className="text-[10px] text-emerald-500 block font-medium mt-0.5">
              ABC Fashion
            </span>
          </div>
        </div>
      </div>

      {/* Dual Insights Breakdown */}
      <div className="grid grid-cols-2 gap-4">
        {/* Intent Distribution */}
        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-[14px] font-bold text-theme-text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-theme-text-muted text-[18px]">
              pie_chart
            </span>
            Customer Intent Classification Share
          </h3>

          <div className="space-y-3 text-[12px]">
            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Order Fulfillment &amp; Tracking (TCS/Leopard)</span>
                <span className="font-mono font-bold">54% (771 tickets)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-zinc-900 dark:bg-zinc-100 rounded-full" style={{ width: "54%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Returns &amp; Size Exchanges</span>
                <span className="font-mono font-bold">22% (314 tickets)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: "22%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Product Stock &amp; Pre-Sale Questions</span>
                <span className="font-mono font-bold">14% (200 tickets)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: "14%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Payment Gateways &amp; Refunds</span>
                <span className="font-mono font-bold">10% (143 tickets)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: "10%" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Omnichannel Distribution */}
        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-[14px] font-bold text-theme-text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-theme-text-muted text-[18px]">
              hub
            </span>
            Omnichannel Volume Split
          </h3>

          <div className="space-y-3 text-[12px]">
            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Instagram Direct Messages</span>
                <span className="font-mono font-bold">42% (600 msgs)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 to-rose-500 rounded-full" style={{ width: "42%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>WhatsApp Cloud Conversations</span>
                <span className="font-mono font-bold">35% (500 msgs)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: "35%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Shopify Storefront Live Chat</span>
                <span className="font-mono font-bold">15% (214 msgs)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: "15%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1 text-theme-text-secondary">
                <span>Facebook Messenger</span>
                <span className="font-mono font-bold">8% (114 msgs)</span>
              </div>
              <div className="h-2 w-full bg-theme-subtle rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: "8%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
