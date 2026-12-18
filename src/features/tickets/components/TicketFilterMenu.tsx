"use client";

import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useTicketStore } from "../hooks/useTicketStore";
import { useTickets } from "../hooks/useTickets";
import { VIEWS } from "../constants";

// Filter button next to the search box. Click it to pick a view (My open, Pending, ...).
export function TicketFilterMenu() {
  const { tickets } = useTickets();
  const { activeView, setView } = useTicketStore();
  const me = useAuth().user?.name ?? "";
  const [isOpen, setIsOpen] = useState(false);

  const pickView = (id: string) => {
    setView(id);
    setIsOpen(false);
  };

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={`View: ${VIEWS.find((v) => v.id === activeView)?.label}`}
        className={`w-7 h-7 rounded-lg flex items-center justify-center border cursor-pointer ${
          isOpen
            ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
            : "bg-theme-card text-theme-text-muted hover:text-theme-text-primary border-theme-border-rim"
        }`}
      >
        <span className="material-symbols-outlined text-[15px]">tune</span>
      </button>

      {isOpen && (
        <>
          {/* Click anywhere outside to close */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 top-[calc(100%+4px)] z-50 w-56 p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl">
            <p className="px-2 pt-1.5 pb-1 text-[9.5px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">
              Views
            </p>

            {VIEWS.map((view) => {
              const count = tickets.filter((t) => view.match(t, me)).length;
              const isActive = activeView === view.id;

              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => pickView(view.id)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12px] cursor-pointer ${
                    isActive
                      ? "bg-theme-selected text-theme-text-primary font-semibold"
                      : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{view.icon}</span>
                  <span className="flex-1 text-left truncate">{view.label}</span>
                  <span className="font-mono text-[10.5px]">{count}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
