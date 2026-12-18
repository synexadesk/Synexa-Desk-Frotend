"use client";

import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

/** Accessible modal: portal, Esc to close, backdrop click, focus on open, scroll lock. */
export function Dialog({ open, onClose, title, description, children, footer, size = "md" }: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  // Keep the latest onClose without re-running the focus effect on every render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`relative w-full ${SIZE_CLASSES[size]} max-h-[90vh] flex flex-col bg-theme-card border border-theme-border-rim rounded-t-2xl sm:rounded-xl shadow-2xl outline-none select-text`}
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2.5 border-b border-theme-border-subtle">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[13px] font-semibold text-theme-text-primary">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-0.5 text-[11.5px] text-theme-text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-6 h-6 rounded-md flex items-center justify-center text-theme-text-dim hover:text-theme-text-primary hover:bg-theme-subtle transition-colors cursor-pointer flex-shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
        {children && <div className="px-4 py-3 overflow-y-auto text-[12px] text-theme-text-secondary">{children}</div>}
        {footer && (
          <div className="px-4 py-2.5 border-t border-theme-border-subtle flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
