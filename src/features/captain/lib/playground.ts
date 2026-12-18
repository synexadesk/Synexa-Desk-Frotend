// What the Playground shows under each answer of the real AI ("Run details")

export interface RunDetails {
  durationMs: number;
  handledBy: string;
  scenarios: number;
  rules: number;
  knowledgeAttached: boolean;
  events: string[]; // tool calls, handoffs, sources
}
