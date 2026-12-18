import { BUILT_IN_TOOLS } from "../constants";
import { useCaptainAssistants, useCaptainTools } from "./useCaptain";

export interface AvailableTool {
  id: string;
  title: string;
  description: string;
  isCustom: boolean;
}

// Tools the current assistant can use: the 7 built-in ones + its enabled custom tools
export function useAvailableTools(): AvailableTool[] {
  const { currentAssistantId } = useCaptainAssistants();
  const { tools } = useCaptainTools(currentAssistantId);
  const custom = tools
    .filter((t) => t.enabled)
    .map((t) => ({ id: t.id, title: t.title, description: t.description, isCustom: true }));

  return [...BUILT_IN_TOOLS.map((t) => ({ ...t, isCustom: false })), ...custom];
}
