"use client";

import React from "react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
  isBot?: boolean;
  status: "Online" | "Busy" | "Away";
  activeTickets: number;
  resolvedToday: number;
  csat: number;
  assignedStores: string[];
}

const MOCK_TEAM: TeamMember[] = [
  {
    id: "tm-1",
    name: "Alex Mercer",
    role: "Lead Agent & Triage Supervisor",
    avatarUrl:
      "https://lh3.googleusercontent.com/aida/AEtjO1Wnwm5M5LostYyVbkvNzk3SlsEfiJHHVBA6Rfj0xT-yGNO8vDn8am5LJ7Kt6cZwtZbzDQd67wXsCexYbSOePC2lXTWBGdea137U4QfDlREtdAYwHRZp5ELIPknJSZbH2Q0W3UKy5G16Hls8Khvl3vDtmuAEbiHz6wFNb3Kf1tm4a6INhZV5NM6jqyneBaRlM5qvFqlyUci3AUt9G18h5ThNnF7UaPgULUxVyQzLo8p_GUbymgDGrvuBlqI",
    status: "Online",
    activeTickets: 6,
    resolvedToday: 24,
    csat: 98.4,
    assignedStores: ["ABC Fashion", "UrbanTrend Hub"],
  },
  {
    id: "tm-2",
    name: "Sara",
    role: "Returns & Size Specialist",
    status: "Online",
    activeTickets: 4,
    resolvedToday: 18,
    csat: 96.1,
    assignedStores: ["ABC Fashion"],
  },
  {
    id: "tm-3",
    name: "Ali",
    role: "Billing & Logistics Specialist",
    status: "Online",
    activeTickets: 5,
    resolvedToday: 15,
    csat: 94.2,
    assignedStores: ["ABC Fashion"],
  },
  {
    id: "tm-4",
    name: "OmniCopilot (AI Agent)",
    role: "Autonomous Autopilot Engine",
    isBot: true,
    status: "Online",
    activeTickets: 12,
    resolvedToday: 84,
    csat: 99.0,
    assignedStores: ["ABC Fashion (Shopify Plus)"],
  },
];

export function TeamManagement() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-theme-canvas select-none">
      {/* Team Top Banner */}
      <div className="bg-theme-card border border-theme-border-rim rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-theme-subtle border border-theme-border-rim flex items-center justify-center text-theme-text-primary font-bold shadow-sm">
              <span className="material-symbols-outlined text-[26px]">badge</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-theme-text-primary">
                  Support Team &amp; Queue Management
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold">
                  4 Active Agents
                </span>
              </div>
              <p className="text-[12px] text-theme-text-muted mt-0.5">
                Real-time queue load, SLA resolution tracking, and round-robin capacity limits.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 pt-2 border-t border-theme-border-subtle">
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Active Queue Load
            </span>
            <span className="text-[18px] font-bold font-mono text-theme-text-primary">
              27 Open Tickets
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Resolved Today
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              141 Tickets
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Team CSAT Score
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              96.9%
            </span>
          </div>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center">
            <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
              Routing Mode
            </span>
            <span className="text-[18px] font-bold font-mono text-emerald-500">
              Skill-Based
            </span>
          </div>
        </div>
      </div>

      {/* Agents Roster */}
      <div className="grid grid-cols-2 gap-4">
        {MOCK_TEAM.map((agent) => (
          <div
            key={agent.id}
            className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {agent.avatarUrl ? (
                  <div className="relative">
                    <img
                      src={agent.avatarUrl}
                      alt={agent.name}
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-theme-border-rim"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-theme-card" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-theme-subtle border border-theme-border-rim flex items-center justify-center font-bold text-theme-text-primary text-[14px]">
                    {agent.isBot ? (
                      <span className="material-symbols-outlined text-[20px]">
                        smart_toy
                      </span>
                    ) : (
                      agent.name.substring(0, 2).toUpperCase()
                    )}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-bold text-theme-text-primary">
                      {agent.name}
                    </h3>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
                      {agent.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-theme-text-muted mt-0.5">
                    {agent.role}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[12px] bg-theme-cardalt p-2.5 rounded-lg border border-theme-border-subtle text-center">
              <div>
                <span className="text-[10px] text-theme-text-dim uppercase block">
                  Active Queue
                </span>
                <span className="font-mono font-bold text-theme-text-primary">
                  {agent.activeTickets}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-theme-text-dim uppercase block">
                  Resolved Today
                </span>
                <span className="font-mono font-bold text-emerald-500">
                  {agent.resolvedToday}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-theme-text-dim uppercase block">
                  CSAT Rating
                </span>
                <span className="font-mono font-bold text-emerald-500">
                  {agent.csat}%
                </span>
              </div>
            </div>

            <div className="text-[11px] text-theme-text-muted flex justify-between pt-1">
              <span>Stores: {agent.assignedStores.join(", ")}</span>
              <span className="font-medium text-emerald-500">Available</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
