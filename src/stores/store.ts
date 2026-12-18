import { create } from "zustand";

interface AppState {
  activeStore: string | null;
  setActiveStore: (storeId: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeStore: null,
  setActiveStore: (activeStore) => set({ activeStore }),
}));
