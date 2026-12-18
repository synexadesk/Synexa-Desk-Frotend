import { RANGES, type OverviewData } from "../lib/overview";
import { useCaptainAssistants, useCaptainSummary, useCaptainUiStore } from "./useCaptain";

export interface CaptainOverview extends OverviewData {
  runs: number;
  monthTokens: number;
  tokenBudget: number;
  isLoading: boolean;
}

export { RANGES };

// Real Captain summary numbers from GET /captain/summary
export function useOverview(): CaptainOverview {
  const { currentAssistantId } = useCaptainAssistants();
  const overviewRange = useCaptainUiStore((s) => s.overviewRange);
  const { data, isLoading } = useCaptainSummary(currentAssistantId, overviewRange);

  const handled = data?.handled ?? 0;
  const resolvedByCaptain = data?.resolved_by_captain ?? 0;
  const handedOff = data?.handed_off ?? 0;
  const closedWithTeam = data?.closed_with_team ?? 0;

  return {
    isLoading,
    runs: data?.runs ?? 0,
    monthTokens: data?.tokens.month_total ?? 0,
    tokenBudget: data?.tokens.budget ?? 0,
    handled,
    resolvedByCaptain,
    handedOff,
    closedWithTeam,
    reopened: 0,
    stayedClosed: resolvedByCaptain,
    timeSavedMinutes: resolvedByCaptain * 4,
    medianResolutionMinutes: 0,
    messagesPerConversation: handled ? Math.round(((data?.runs ?? 0) / handled) * 10) / 10 : 0,
    csatCaptain: 0,
    csatAssisted: 0,
    csatHumans: 0,
    handoffReasons: [
      { label: "Handed off", value: handedOff },
      { label: "Errors / fallbacks", value: data?.outcomes.error ?? 0 },
    ],
    trend: data?.trend ?? [],
  };
}
