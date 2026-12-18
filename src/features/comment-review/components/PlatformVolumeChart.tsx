"use client";

import { useAllComments } from "../hooks/useComments";
import { countBy } from "../lib/analytics";
import { PLATFORM_META, PLATFORM_ORDER } from "../constants";
import { ChartCard } from "./ChartCard";
import { RankedBars } from "./RankedBars";

// How many comments came from Instagram, Facebook and TikTok
export function PlatformVolumeChart() {
  const { data: comments = [] } = useAllComments();
  const counts = countBy(comments, (c) => c.platform);

  return (
    <ChartCard title="Comments per platform">
      <RankedBars rows={PLATFORM_ORDER.map((p) => ({ label: PLATFORM_META[p].label, value: counts[p] ?? 0 }))} />
    </ChartCard>
  );
}
