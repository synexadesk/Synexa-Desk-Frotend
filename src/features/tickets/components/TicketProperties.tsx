"use client";

import { useState } from "react";
import { TicketPriority, TicketStatus, TicketType } from "@/types";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { AI_AGENT, useTicketActions } from "../hooks/useTickets";
import { useAgents } from "@/features/settings/hooks/useAgents";
import { useTeams } from "@/features/settings/hooks/useTeams";
import { useSlaPolicies } from "@/features/settings/hooks/useSlaPolicies";
import { PRIORITIES, STATUSES, STATUS_LABELS, TYPES, isSlaRunning } from "../constants";
import { PropertySelect } from "./PropertySelect";
import { SlaTimer } from "./SlaTimer";

// Turns ["low", "high"] into [{ value: "low", label: "Low" }, ...]
const toOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }));

// Keep the ticket's current value in the list even if it was deleted in Settings
const withCurrent = (list: string[], current: string) => (current && !list.includes(current) ? [...list, current] : list);

// Right panel: status, priority, type, assignee, team, tags, SLA
export function TicketProperties() {
  const { ticket } = useSelectedTicket();
  const { updateTicket } = useTicketActions();
  const [newTag, setNewTag] = useState("");
  // Agents and teams of this store (Settings → Agents / Teams)
  const agentNames = useAgents().agents.map((a) => a.name);
  const teamNames = useTeams().teams.map((t) => t.name);
  const { policies } = useSlaPolicies();

  if (!ticket) return null;

  const addTag = () => {
    const tag = newTag.trim().replace(/^#/, "");
    if (tag && !ticket.tags.includes(tag)) updateTicket(ticket.id, { tags: [...ticket.tags, tag] });
    setNewTag("");
  };

  const removeTag = (tag: string) => updateTicket(ticket.id, { tags: ticket.tags.filter((t) => t !== tag) });

  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-3 space-y-2">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Ticket properties</h3>

      <PropertySelect
        label="Status"
        value={ticket.status}
        options={STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
        onChange={(value) => updateTicket(ticket.id, { status: value as TicketStatus })}
      />
      <PropertySelect
        label="Priority"
        value={ticket.priority}
        options={toOptions(PRIORITIES)}
        onChange={(value) => updateTicket(ticket.id, { priority: value as TicketPriority })}
      />
      <PropertySelect
        label="Type"
        value={ticket.type}
        options={toOptions(TYPES)}
        onChange={(value) => updateTicket(ticket.id, { type: value as TicketType })}
      />
      <PropertySelect
        label="Assignee"
        value={ticket.assignee}
        options={[{ value: "", label: "Unassigned" }, ...toOptions(withCurrent([...agentNames, AI_AGENT], ticket.assignee))]}
        onChange={(value) => updateTicket(ticket.id, { assignee: value })}
      />
      <PropertySelect
        label="Team"
        value={ticket.team}
        options={[{ value: "", label: "No team" }, ...toOptions(withCurrent(teamNames, ticket.team))]}
        onChange={(value) => updateTicket(ticket.id, { team: value })}
      />

      {/* Tags */}
      <div className="space-y-1 pt-1">
        <span className="text-[11px] text-theme-text-muted">Tags</span>
        <div className="flex flex-wrap gap-1">
          {ticket.tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-0.5 pl-1.5 pr-0.5 py-0.5 rounded bg-theme-subtle border border-theme-border-subtle text-[10.5px] text-theme-text-secondary"
            >
              #{tag}
              <button type="button" onClick={() => removeTag(tag)} className="cursor-pointer hover:text-rose-500" title="Remove tag">
                <span className="material-symbols-outlined text-[12px]">close</span>
              </button>
            </span>
          ))}
          <input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTag()}
            placeholder="+ add tag"
            className="w-20 bg-transparent text-[10.5px] text-theme-text-primary placeholder:text-theme-text-dim focus:outline-none"
          />
        </div>
      </div>

      {/* SLA: the policy, and its clocks (a clock disappears when its target is met) */}
      <div className="space-y-1.5 pt-2 border-t border-theme-border-subtle">
        <PropertySelect
          label="SLA policy"
          value={ticket.slaPolicy?.id ?? ""}
          options={[{ value: "", label: "No SLA" }, ...policies.map((p) => ({ value: p.id, label: p.name }))]}
          onChange={(value) => updateTicket(ticket.id, { slaPolicyId: value })}
        />
        {ticket.slaPolicy && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-theme-text-muted">Reply due</span>
              {ticket.slaDueAt && isSlaRunning(ticket) ? (
                <SlaTimer dueAt={ticket.slaDueAt} />
              ) : (
                <span className="text-[10.5px] text-theme-text-dim">{ticket.slaDueAt ? "Paused" : "Done"}</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-theme-text-muted">Solve by</span>
              {ticket.resolutionDueAt ? <SlaTimer dueAt={ticket.resolutionDueAt} /> : <span className="text-[10.5px] text-theme-text-dim">Done</span>}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
