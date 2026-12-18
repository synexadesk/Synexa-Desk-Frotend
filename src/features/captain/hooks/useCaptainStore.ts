import { useCaptainAssistants, useCaptainUiStore } from "./useCaptain";

// Compatibility UI-only store export (all server state lives in useCaptain.ts via React Query)
export { useCaptainUiStore };

export function useCurrentAssistant() {
  return useCaptainAssistants().currentAssistant;
}
