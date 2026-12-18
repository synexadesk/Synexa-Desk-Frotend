"use client";

import { useAllComments } from "../hooks/useComments";
import { firstReply } from "../lib/analytics";
import { ChartCard } from "./ChartCard";
import { RankedBars } from "./RankedBars";

// AI vs human: who answered each comment first
export function HandledByChart() {
  const { data: comments = [] } = useAllComments();
  const replies = comments.map(firstReply);

  return (
    <ChartCard title="AI vs human handled" subtitle="Who replied to the comment first">
      <RankedBars
        rows={[
          { label: "AI replied first", value: replies.filter((r) => r?.by === "ai").length },
          { label: "Human replied first", value: replies.filter((r) => r?.by === "human").length },
          { label: "No reply yet", value: replies.filter((r) => r === null).length },
        ]}
      />
    </ChartCard>
  );
}
