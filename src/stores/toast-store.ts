import { create } from "zustand";

// Small messages at the bottom of the screen, e.g. "Only administrators can do this".
// Hook files call showError() when the backend says no. Shown by components/common/Toasts.tsx.

interface Toast {
  id: number;
  text: string;
  kind: "error" | "success";
}

interface ToastState {
  toasts: Toast[];
  show: (text: string, kind?: Toast["kind"]) => void;
  hide: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (text, kind = "error") => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, text, kind }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 5000);
  },
  hide: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Use outside React components too, e.g. in a hook's onError */
export const showError = (error: unknown) =>
  useToastStore.getState().show(error instanceof Error ? error.message : String(error), "error");

export const showSuccess = (text: string) => useToastStore.getState().show(text, "success");
