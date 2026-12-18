"use client";

import React, { useState } from "react";

export function AiAssistantDashboard() {
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [autoDispatchEnabled, setAutoDispatchEnabled] = useState(true);
  const [intentRoutingEnabled, setIntentRoutingEnabled] = useState(true);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-theme-canvas select-none">
      {/* Top Banner */}
      <div className="bg-theme-card border border-theme-border-rim rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-theme-subtle border border-theme-border-rim flex items-center justify-center text-theme-text-primary font-bold shadow-sm">
              <span className="material-symbols-outlined text-[26px]">
                smart_toy
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-theme-text-primary">
                  AI Assistant &amp; Autopilot Engine
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live 99.9%
                </span>
              </div>
              <p className="text-[12px] text-theme-text-muted mt-0.5">
                Autonomous intent matching, Shopify catalog grounding, and 1-Click customer resolution.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-theme-subtle border border-theme-border-rim">
              <span className="text-[12px] font-medium text-theme-text-muted">
                Autopilot Dispatch:
              </span>
              <button
                onClick={() => setAutoDispatchEnabled(!autoDispatchEnabled)}
                className={`w-8 h-4 rounded-full relative p-0.5 flex items-center shadow-inner cursor-pointer transition-colors ${
                  autoDispatchEnabled ? "bg-emerald-600" : "bg-slate-300 dark:bg-zinc-700"
                }`}
                type="button"
              >
                <div
                  className={`w-3 h-3 rounded-full bg-white shadow transition-transform ${
                    autoDispatchEnabled ? "ml-auto" : "mr-auto"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Real-time KPIs */}
        <div className="grid grid-cols-4 gap-3 pt-2 border-t border-theme-border-subtle">
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Autonomous Resolution
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              78.4%
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Avg Response Latency
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              0.38s
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Intent Accuracy
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              99.1%
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Auto-Dispatched Today
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              342 Tickets
            </span>
          </div>
        </div>
      </div>

      {/* Autonomous AI Agents Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-500 text-[20px]">
                local_shipping
              </span>
              <span className="font-bold text-[13px] text-theme-text-primary">
                Order &amp; Tracking Agent
              </span>
            </div>
            <span className="px-2 py-0.2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
              Active
            </span>
          </div>
          <p className="text-[12px] text-theme-text-muted leading-relaxed">
            Direct integration with TCS, Leopard, and Trax logistics APIs. Verifies live delivery milestones and dispatches immediate ETA.
          </p>
          <div className="text-[11px] font-mono text-theme-text-dim pt-2 border-t border-theme-border-subtle flex justify-between">
            <span>Confidence: 94%</span>
            <span>Handled: 184 today</span>
          </div>
        </div>

        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500 text-[20px]">
                cached
              </span>
              <span className="font-bold text-[13px] text-theme-text-primary">
                Returns &amp; Exchange Bot
              </span>
            </div>
            <span className="px-2 py-0.2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
              Active
            </span>
          </div>
          <p className="text-[12px] text-theme-text-muted leading-relaxed">
            Evaluates return eligibility within policy guidelines, checks inventory for alternative sizes, and books reverse courier pickups.
          </p>
          <div className="text-[11px] font-mono text-theme-text-dim pt-2 border-t border-theme-border-subtle flex justify-between">
            <span>Confidence: 89%</span>
            <span>Handled: 64 today</span>
          </div>
        </div>

        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-rose-500 text-[20px]">
                credit_card
              </span>
              <span className="font-bold text-[13px] text-theme-text-primary">
                Payment Reconciler
              </span>
            </div>
            <span className="px-2 py-0.2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
              Active
            </span>
          </div>
          <p className="text-[12px] text-theme-text-muted leading-relaxed">
            Reconciles failed checkout sessions with bank gateway settlement logs and un-holds orders without manual human triage.
          </p>
          <div className="text-[11px] font-mono text-theme-text-dim pt-2 border-t border-theme-border-subtle flex justify-between">
            <span>Confidence: 82%</span>
            <span>Handled: 38 today</span>
          </div>
        </div>
      </div>

      {/* Live AI Decision Log */}
      <div className="bg-theme-card border border-theme-border-rim rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-theme-text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-theme-text-muted text-[18px]">
              history
            </span>
            Real-Time AI Decision Stream
          </h3>
          <span className="text-[11px] text-theme-text-dim font-mono">
            Auto-refreshing live
          </span>
        </div>

        <div className="space-y-2">
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <div>
                <span className="font-bold text-theme-text-primary">
                  Ahmed Khan (Order #4821)
                </span>
                <span className="text-theme-text-muted ml-2">
                  Matched TCS tracking TCS-8829104 &amp; generated 1-click dispatch response.
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-theme-text-dim">
              2m ago
            </span>
          </div>

          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <div>
                <span className="font-bold text-theme-text-primary">
                  Sara Ahmed (Order #4810)
                </span>
                <span className="text-theme-text-muted ml-2">
                  Verified stock for Large Denim Jacket (14 available). Scheduled courier pickup.
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-theme-text-dim">
              8m ago
            </span>
          </div>

          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <div>
                <span className="font-bold text-theme-text-primary">
                  Hamza Tariq (Shopify Catalog)
                </span>
                <span className="text-theme-text-muted ml-2">
                  Queried inventory for SKU: HYA-50ML. Delivered direct cart checkout link.
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-theme-text-dim">
              15m ago
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
