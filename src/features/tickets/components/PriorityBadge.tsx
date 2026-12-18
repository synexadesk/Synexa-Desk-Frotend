import { TicketPriority } from "@/types";
import { PRIORITY_COLORS } from "../constants";

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className="flex items-center gap-1 text-[10px] text-theme-text-muted capitalize">
      <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_COLORS[priority]}`} />
      {priority}
    </span>
  );
}
