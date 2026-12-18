"use client";

import React, { useState } from "react";
import { ChannelIcon } from "@/components/common/ChannelBadge";

interface CustomerRecord {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  store: string;
  channel: "instagram" | "whatsapp" | "shopify" | "messenger";
  status: "VIP" | "Regular" | "New" | "At Risk";
  totalSpent: number;
  orderCount: number;
  lastActive: string;
  city: string;
}

const MOCK_CUSTOMERS: CustomerRecord[] = [
  {
    id: "cust-1",
    name: "Ahmed Khan",
    initials: "AK",
    email: "ahmed.khan@gmail.com",
    phone: "+92 300 8492019",
    store: "ABC Fashion",
    channel: "instagram",
    status: "VIP",
    totalSpent: 24500,
    orderCount: 5,
    lastActive: "2m ago",
    city: "Karachi",
  },
  {
    id: "cust-2",
    name: "Zoya Malik",
    initials: "ZM",
    email: "zoya.malik@icloud.com",
    phone: "+92 301 5566778",
    store: "ABC Fashion",
    channel: "instagram",
    status: "VIP",
    totalSpent: 15600,
    orderCount: 4,
    lastActive: "1h ago",
    city: "Lahore",
  },
  {
    id: "cust-3",
    name: "Ali Raza",
    initials: "AR",
    email: "ali.raza@yahoo.com",
    phone: "+92 345 1122334",
    store: "UrbanTrend",
    channel: "messenger",
    status: "Regular",
    totalSpent: 12000,
    orderCount: 3,
    lastActive: "32m ago",
    city: "Islamabad",
  },
  {
    id: "cust-4",
    name: "Bilal Siddiqui",
    initials: "BS",
    email: "bilal.siddiqui@gmail.com",
    phone: "+92 312 9988776",
    store: "ABC Fashion",
    channel: "whatsapp",
    status: "Regular",
    totalSpent: 9400,
    orderCount: 3,
    lastActive: "2h ago",
    city: "Rawalpindi",
  },
  {
    id: "cust-5",
    name: "Sara Ahmed",
    initials: "SA",
    email: "sara.ahmed@outlook.com",
    phone: "+92 321 4455667",
    store: "ABC Fashion",
    channel: "whatsapp",
    status: "Regular",
    totalSpent: 7200,
    orderCount: 2,
    lastActive: "8m ago",
    city: "Karachi",
  },
  {
    id: "cust-6",
    name: "Hamza Tariq",
    initials: "HT",
    email: "hamza.tariq@gmail.com",
    phone: "+92 333 9876543",
    store: "ABC Fashion",
    channel: "shopify",
    status: "New",
    totalSpent: 3800,
    orderCount: 1,
    lastActive: "15m ago",
    city: "Faisalabad",
  },
  {
    id: "cust-7",
    name: "Dua Fatima",
    initials: "DF",
    email: "dua.fatima@gmail.com",
    phone: "+92 302 7788990",
    store: "ABC Fashion",
    channel: "instagram",
    status: "VIP",
    totalSpent: 32000,
    orderCount: 7,
    lastActive: "1d ago",
    city: "Lahore",
  },
  {
    id: "cust-8",
    name: "Usman Ghani",
    initials: "UG",
    email: "usman.ghani@gmail.com",
    phone: "+92 334 2233445",
    store: "UrbanTrend",
    channel: "whatsapp",
    status: "At Risk",
    totalSpent: 18500,
    orderCount: 4,
    lastActive: "14d ago",
    city: "Peshawar",
  },
];

export function CustomerDirectory() {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord>(
    MOCK_CUSTOMERS[0]
  );

  const filtered = MOCK_CUSTOMERS.filter((c) => {
    if (search) {
      const q = search.toLowerCase();
      const match =
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.store.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedTag !== "All" && c.status !== selectedTag) return false;
    return true;
  });

  return (
    <div className="flex h-screen w-full overflow-hidden bg-theme-canvas select-none">
      {/* List Column */}
      <div className="w-[420px] flex-shrink-0 bg-theme-panel border-r border-theme-border-subtle flex flex-col justify-between">
        <div className="p-3 space-y-2 border-b border-theme-border-subtle">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-theme-text-primary">
              Contacts Directory
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-theme-card text-theme-text-muted text-[11px] font-mono border border-theme-border-subtle">
              {filtered.length} Customers
            </span>
          </div>

          <div className="relative">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-theme-text-dim">
              search
            </span>
            <input
              type="text"
              placeholder="Search by name, email, phone, or store..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-theme-card text-[12px] text-theme-text-primary border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {["All", "VIP", "Regular", "New", "At Risk"].map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                  selectedTag === tag
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold shadow-xs"
                    : "bg-theme-subtle text-theme-text-muted hover:bg-theme-subtle-hover hover:text-theme-text-primary border border-theme-border-rim"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Customer Feed */}
        <div className="flex-1 overflow-y-auto divide-y divide-theme-border-subtle">
          {filtered.map((cust) => {
            const isSelected = selectedCustomer.id === cust.id;
            return (
              <div
                key={cust.id}
                onClick={() => setSelectedCustomer(cust)}
                className={`p-3 cursor-pointer transition-all ${
                  isSelected
                    ? "bg-theme-selected border-l-2 border-l-zinc-900 dark:border-l-zinc-100 shadow-sm"
                    : "bg-theme-panel hover:bg-theme-card"
                }`}
              >
                <div className="flex items-start justify-between gap-1 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-theme-subtle border border-theme-border-rim flex items-center justify-center font-bold text-[11px] text-theme-text-primary">
                      {cust.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-theme-text-primary truncate">
                        {cust.name}
                      </div>
                      <div className="text-[11px] text-theme-text-muted font-mono truncate">
                        {cust.email}
                      </div>
                    </div>
                  </div>
                  <ChannelIcon channel={cust.channel} />
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.2 rounded bg-theme-card border border-theme-border-rim text-theme-text-muted text-[10px]">
                      {cust.store}
                    </span>
                    <span
                      className={`px-1.5 py-0.2 rounded font-semibold text-[10px] ${
                        cust.status === "VIP"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                          : cust.status === "At Risk"
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30"
                          : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      {cust.status}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-theme-text-primary">
                    Rs. {cust.totalSpent.toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Pane */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-theme-canvas">
        {/* Customer Header Banner */}
        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-theme-subtle border border-theme-border-rim flex items-center justify-center font-bold text-[20px] text-theme-text-primary">
                {selectedCustomer.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[20px] font-bold text-theme-text-primary">
                    {selectedCustomer.name}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-[11px] font-bold">
                    {selectedCustomer.status} Customer
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[12px] text-theme-text-muted mt-1 font-mono">
                  <span>{selectedCustomer.email}</span>
                  <span>•</span>
                  <span>{selectedCustomer.phone}</span>
                  <span>•</span>
                  <span>{selectedCustomer.city}, Pakistan</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-[12px] font-semibold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>Open in Inbox</span>
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-3 pt-2 border-t border-theme-border-subtle">
            <div className="bg-theme-cardalt p-3 rounded-lg border border-theme-border-subtle text-center">
              <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
                Lifetime Value
              </span>
              <span className="text-[16px] font-bold font-mono text-theme-text-primary">
                Rs. {selectedCustomer.totalSpent.toLocaleString()}
              </span>
            </div>
            <div className="bg-theme-cardalt p-3 rounded-lg border border-theme-border-subtle text-center">
              <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
                Total Orders
              </span>
              <span className="text-[16px] font-bold font-mono text-theme-text-primary">
                {selectedCustomer.orderCount} Orders
              </span>
            </div>
            <div className="bg-theme-cardalt p-3 rounded-lg border border-theme-border-subtle text-center">
              <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
                Avg Order Value
              </span>
              <span className="text-[16px] font-bold font-mono text-theme-text-primary">
                Rs.{" "}
                {Math.round(
                  selectedCustomer.totalSpent / selectedCustomer.orderCount
                ).toLocaleString()}
              </span>
            </div>
            <div className="bg-theme-cardalt p-3 rounded-lg border border-theme-border-subtle text-center">
              <span className="text-[11px] text-theme-text-dim block uppercase font-medium">
                Affiliated Store
              </span>
              <span className="text-[14px] font-semibold text-theme-text-primary">
                {selectedCustomer.store}
              </span>
            </div>
          </div>
        </div>

        {/* Activity & Order History */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-theme-card border border-theme-border-rim rounded-xl p-4 shadow-sm space-y-3">
            <h3 className="text-[14px] font-bold text-theme-text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-emerald-500 text-[18px]">
                shopping_bag
              </span>
              Shopify Order Timeline
            </h3>

            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-mono font-bold text-theme-text-primary">
                    #4821 • Black Fleece Hoodie (L)
                  </span>
                  <span className="px-2 py-0.2 rounded-full bg-theme-card border border-theme-border-rim text-theme-text-primary font-bold text-[10px]">
                    SHIPPED
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-theme-text-muted">
                  <span>Tracking: TCS-8829104</span>
                  <span className="font-mono font-bold text-theme-text-primary">
                    Rs. 4,500
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-mono font-bold text-theme-text-primary">
                    #4792 • White Heavyweight T-Shirt
                  </span>
                  <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-bold text-[10px]">
                    DELIVERED
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-theme-text-muted">
                  <span>Delivered on Sep 18, 2024</span>
                  <span className="font-mono font-bold text-theme-text-primary">
                    Rs. 2,500
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-theme-card border border-theme-border-rim rounded-xl p-4 shadow-sm space-y-3">
            <h3 className="text-[14px] font-bold text-theme-text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-theme-text-muted text-[18px]">
                forum
              </span>
              Omnichannel Activity
            </h3>

            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-[12px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-theme-text-primary">
                    Instagram Direct
                  </span>
                  <span className="text-[10px] text-theme-text-dim font-mono">
                    2m ago
                  </span>
                </div>
                <p className="text-theme-text-muted">
                  &quot;Where is my order #4821? I haven&apos;t received tracking yet.&quot;
                </p>
              </div>

              <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-[12px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-theme-text-primary">
                    Automated Linkage Event
                  </span>
                  <span className="text-[10px] text-theme-text-dim font-mono">
                    10:42 AM
                  </span>
                </div>
                <p className="text-theme-text-muted">
                  Order #4821 matched with Shopify order database &amp; TCS API.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
