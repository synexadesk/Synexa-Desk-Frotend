"use client";

import { useToastStore } from "@/stores/toast-store";

// Shows the messages from stores/toast-store.ts (bottom right, gone after 5 seconds)
export function Toasts() {
  const { toasts, hide } = useToastStore();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-start gap-2 px-3 py-2.5 rounded-xl shadow-2xl border text-[12px] ${
            toast.kind === "error"
              ? "bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200"
              : "bg-emerald-50 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">{toast.kind === "error" ? "error" : "check_circle"}</span>
          <span className="flex-1">{toast.text}</span>
          <button type="button" onClick={() => hide(toast.id)} className="cursor-pointer opacity-60 hover:opacity-100" title="Close">
            <span className="material-symbols-outlined text-[14px]">close</span>
          </button>
        </div>
      ))}
    </div>
  );
}
