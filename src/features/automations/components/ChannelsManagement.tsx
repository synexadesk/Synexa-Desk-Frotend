"use client";

import React from "react";
import { ChannelIcon } from "@/components/common/ChannelBadge";

interface ChannelConfig {
  id: string;
  name: string;
  type: "instagram" | "whatsapp" | "shopify" | "messenger" | "email";
  handle: string;
  status: "Connected" | "Syncing" | "Offline";
  volumeToday: number;
  avgResponseTime: string;
  assignedTeam: string;
  autoRouting: boolean;
}

const MOCK_CHANNELS: ChannelConfig[] = [
  {
    id: "ch-1",
    name: "Instagram Direct",
    type: "instagram",
    handle: "@abcfashion.pk & @urbantrend",
    status: "Connected",
    volumeToday: 412,
    avgResponseTime: "38s",
    assignedTeam: "Support & AI Autopilot",
    autoRouting: true,
  },
  {
    id: "ch-2",
    name: "WhatsApp Cloud API",
    type: "whatsapp",
    handle: "+92 300 8492000 (Verified Business)",
    status: "Connected",
    volumeToday: 380,
    avgResponseTime: "24s",
    assignedTeam: "Order Desk & Couriers",
    autoRouting: true,
  },
  {
    id: "ch-3",
    name: "Shopify Storefront Chat",
    type: "shopify",
    handle: "Storefront Float Widget (3 Stores)",
    status: "Connected",
    volumeToday: 142,
    avgResponseTime: "15s",
    assignedTeam: "Pre-Sale Bot Active",
    autoRouting: true,
  },
  {
    id: "ch-4",
    name: "Facebook Messenger",
    type: "messenger",
    handle: "UrbanTrend Official Page",
    status: "Connected",
    volumeToday: 98,
    avgResponseTime: "1m 12s",
    assignedTeam: "Support Team",
    autoRouting: true,
  },
  {
    id: "ch-5",
    name: "Customer Support Email",
    type: "email",
    handle: "support@urbantrend.com",
    status: "Connected",
    volumeToday: 64,
    avgResponseTime: "4m 20s",
    assignedTeam: "Escalations & Billing",
    autoRouting: false,
  },
];

export function ChannelsManagement() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-theme-canvas select-none">
      {/* Channels Top Banner */}
      <div className="bg-theme-card border border-theme-border-rim rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-theme-subtle border border-theme-border-rim flex items-center justify-center text-theme-text-primary font-bold shadow-sm">
              <span className="material-symbols-outlined text-[26px]">forum</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-theme-text-primary">
                  Omnichannel Communication Streams
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold">
                  5 Channels Online
                </span>
              </div>
              <p className="text-[12px] text-theme-text-muted mt-0.5">
                Unified message ingestion, webhooks, and round-robin agent distribution.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 pt-2 border-t border-theme-border-subtle">
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Inbound Messages Today
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              1,096 Messages
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Overall SLA Performance
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              98.7% On-Time
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Avg Omnichannel Latency
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              32s
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Webhook Delivery Status
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              0 Failures
            </span>
          </div>
        </div>
      </div>

      {/* Channels List */}
      <div className="grid grid-cols-2 gap-4">
        {MOCK_CHANNELS.map((ch) => (
          <div
            key={ch.id}
            className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <ChannelIcon channel={ch.type} className="w-8 h-8" />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-bold text-theme-text-primary">
                      {ch.name}
                    </h3>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
                      {ch.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-theme-text-muted font-mono mt-0.5">
                    {ch.handle}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px] bg-theme-cardalt p-2.5 rounded-lg border border-theme-border-subtle">
              <div>
                <span className="text-[10px] text-theme-text-dim uppercase block">
                  Today Volume
                </span>
                <span className="font-mono font-bold text-theme-text-primary">
                  {ch.volumeToday} msgs
                </span>
              </div>
              <div>
                <span className="text-[10px] text-theme-text-dim uppercase block">
                  Avg First Response
                </span>
                <span className="font-mono font-bold text-emerald-500">
                  {ch.avgResponseTime}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-theme-text-muted pt-1">
              <span>Routing: {ch.assignedTeam}</span>
              <span className="text-emerald-500 font-medium">Auto-Ingestion ON</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
