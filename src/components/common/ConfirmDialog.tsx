"use client";

import { Dialog } from "@/components/ui/dialog";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive,
  isPending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="h-7 px-3 rounded-lg text-[11.5px] font-medium text-theme-text-secondary hover:bg-theme-subtle transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={`h-7 px-3 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
              destructive
                ? "bg-rose-600 hover:bg-rose-500 text-white"
                : "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90"
            }`}
          >
            {isPending ? "Working…" : confirmLabel}
          </button>
        </>
      }
    />
  );
}
