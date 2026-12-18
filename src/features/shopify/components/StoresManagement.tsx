"use client";

import React, { useState } from "react";

interface StoreDetail {
  id: string;
  name: string;
  domain: string;
  plan: "Shopify Plus" | "Shopify Advanced";
  status: "Synced" | "Syncing" | "Attention";
  productsCount: number;
  ordersCount: number;
  currency: string;
  revenue: number;
  lastWebhook: string;
  activeCouriers: string[];
}

const SINGLE_STORE: StoreDetail = {
  id: "store-1",
  name: "ABC Fashion",
  domain: "abcfashion-pk.myshopify.com",
  plan: "Shopify Plus",
  status: "Synced",
  productsCount: 482,
  ordersCount: 4821,
  currency: "Rs.",
  revenue: 14820000,
  lastWebhook: "2s ago (orders/create)",
  activeCouriers: ["TCS Express", "Leopard Logistics", "PostEx"],
};

export function StoresManagement() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  const handleTriggerSync = () => {
    setIsSyncing(true);
    setSyncStatusMsg("Syncing catalog and orders from Shopify API...");
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatusMsg("Store catalog successfully synchronized!");
      setTimeout(() => setSyncStatusMsg(null), 3000);
    }, 1500);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-theme-canvas select-none">
      {/* Stores Top Banner */}
      <div className="bg-theme-card border border-theme-border-rim rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400 font-bold shadow-sm">
              <span className="material-symbols-outlined text-[26px]">
                storefront
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-theme-text-primary">
                  Shopify Connected Store
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold">
                  1 Store Active
                </span>
              </div>
              <p className="text-[12px] text-theme-text-muted mt-0.5">
                Real-time bidirectional catalog, customer profile, and order status synchronization with Shopify Plus.
              </p>
            </div>
          </div>

          <button
            onClick={handleTriggerSync}
            disabled={isSyncing}
            className="px-4 h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-[12px] font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-75"
          >
            <span
              className={`material-symbols-outlined text-[16px] ${
                isSyncing ? "animate-spin" : ""
              }`}
            >
              sync
            </span>
            <span>{isSyncing ? "Synchronizing..." : "Sync Store Catalog"}</span>
          </button>
        </div>

        {syncStatusMsg && (
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-[12px] flex items-center gap-2 animate-in fade-in duration-200">
            <span className="material-symbols-outlined text-[16px]">info</span>
            <span>{syncStatusMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-3 pt-2 border-t border-theme-border-subtle">
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Total Processed Orders
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              {SINGLE_STORE.ordersCount.toLocaleString()} Orders
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Total Store GMV
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              Rs. 14.82M
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Synced Catalog SKUs
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              {SINGLE_STORE.productsCount} SKUs
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Webhook Health
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              100% Live
            </span>
          </div>
        </div>
      </div>

      {/* Main Single Store Detail Card */}
      <div className="max-w-3xl">
        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-theme-subtle border border-theme-border-rim flex items-center justify-center text-theme-text-primary font-bold">
                <span className="material-symbols-outlined text-[22px]">store</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-bold text-theme-text-primary">
                    {SINGLE_STORE.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
                    {SINGLE_STORE.plan}
                  </span>
                </div>
                <div className="text-[12px] text-theme-text-muted font-mono mt-0.5">
                  {SINGLE_STORE.domain}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Connected & Synced</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-[12px] bg-theme-cardalt p-3.5 rounded-lg border border-theme-border-subtle">
            <div>
              <span className="text-[10px] text-theme-text-dim uppercase block font-semibold">
                Active Catalog
              </span>
              <span className="font-mono font-bold text-theme-text-primary text-[14px]">
                {SINGLE_STORE.productsCount} Products
              </span>
            </div>
            <div>
              <span className="text-[10px] text-theme-text-dim uppercase block font-semibold">
                Total Orders Synced
              </span>
              <span className="font-mono font-bold text-theme-text-primary text-[14px]">
                {SINGLE_STORE.ordersCount.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-theme-text-dim uppercase block font-semibold">
                Store Currency
              </span>
              <span className="font-mono font-bold text-theme-text-primary text-[14px]">
                PKR (Rs.)
              </span>
            </div>
          </div>

          <div className="space-y-2 text-[12px]">
            <div className="flex justify-between py-1 border-b border-theme-border-subtle text-theme-text-muted">
              <span>Integrated Courier Services:</span>
              <span className="font-medium text-theme-text-primary">
                {SINGLE_STORE.activeCouriers.join(" • ")}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-theme-border-subtle text-theme-text-muted">
              <span>Last Webhook Trigger:</span>
              <span className="font-mono text-emerald-500 font-medium">
                {SINGLE_STORE.lastWebhook}
              </span>
            </div>
            <div className="flex justify-between py-1 text-theme-text-muted">
              <span>Webhook Endpoints:</span>
              <span className="font-mono text-[11px] text-theme-text-dim">
                /api/shopify/webhooks (Active)
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-theme-border-subtle flex gap-2.5">
            <button
              onClick={handleTriggerSync}
              disabled={isSyncing}
              className="flex-1 py-2 rounded-lg bg-theme-subtle hover:bg-theme-subtle-hover border border-theme-border-rim text-theme-text-primary text-[12px] font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70"
            >
              <span className="material-symbols-outlined text-[15px]">sync</span>
              <span>{isSyncing ? "Syncing..." : "Sync Store Now"}</span>
            </button>
            <button
              onClick={() => alert("Shopify API configuration is live and active.")}
              className="py-2 px-4 rounded-lg bg-theme-subtle hover:bg-theme-subtle-hover border border-theme-border-rim text-theme-text-primary text-[12px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">settings</span>
              <span>Configure Settings</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

