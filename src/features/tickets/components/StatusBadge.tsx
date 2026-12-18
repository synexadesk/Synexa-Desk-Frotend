import { TicketStatus } from "@/types";
import { STATUS_COLORS, STATUS_LABELS } from "../constants";

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`px-1.5 py-0.5 rounded border text-[9.5px] font-semibold leading-none ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
