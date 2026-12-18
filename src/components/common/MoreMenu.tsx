"use client";

import { useState } from "react";

interface MenuItem {
  label: string;
  icon: string;
  onClick: () => void;
  danger?: boolean;
}

// The "⋮" button on cards with a small list of actions
export function MoreMenu({ items }: { items: MenuItem[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="More actions"
        className="w-7 h-7 rounded-lg flex items-center justify-center text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]">more_vert</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+2px)] z-50 w-48 p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl">
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  item.onClick();
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12px] text-left cursor-pointer hover:bg-theme-subtle ${
                  item.danger ? "text-rose-600 dark:text-rose-400" : "text-theme-text-primary"
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
