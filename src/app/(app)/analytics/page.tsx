import { redirect } from "next/navigation";

// Analytics moved to Reports (Overview, Conversations, Agents, Labels, Inbox, Team, CSAT, SLA, Bot)
export default function AnalyticsPage() {
  redirect("/reports");
}
