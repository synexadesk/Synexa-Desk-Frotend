import { create } from "zustand";
import type {
  AccountSettings,
  AssignmentPolicy,
  AuditLog,
  AutomationRule,
  CannedResponse,
  CustomAttribute,
  CustomRole,
  Label,
  Macro,
  MessageTemplate,
  SettingsAgent,
  SlaPolicy,
  Team,
} from "@/types";
import {
  MOCK_ACCOUNT,
  MOCK_AGENTS,
  MOCK_ASSIGNMENT,
  MOCK_ATTRIBUTES,
  MOCK_AUDIT,
  MOCK_AUTOMATIONS,
  MOCK_CANNED,
  MOCK_LABELS,
  MOCK_MACROS,
  MOCK_ROLES,
  MOCK_SLA,
  MOCK_TEAMS,
  MOCK_TEMPLATES,
} from "../mockData";

// Every list on the Settings pages, by name
export interface SettingsLists {
  agents: SettingsAgent;
  teams: Team;
  labels: Label;
  attributes: CustomAttribute;
  automations: AutomationRule;
  macros: Macro;
  cannedResponses: CannedResponse;
  slaPolicies: SlaPolicy;
  assignmentPolicies: AssignmentPolicy;
  templates: MessageTemplate;
  customRoles: CustomRole;
}
type ListName = keyof SettingsLists;

interface SettingsState {
  account: AccountSettings;
  agents: SettingsAgent[];
  teams: Team[];
  labels: Label[];
  attributes: CustomAttribute[];
  automations: AutomationRule[];
  macros: Macro[];
  cannedResponses: CannedResponse[];
  slaPolicies: SlaPolicy[];
  assignmentPolicies: AssignmentPolicy[];
  templates: MessageTemplate[];
  customRoles: CustomRole[];
  auditLogs: AuditLog[];

  updateAccount: (changes: Partial<AccountSettings>, logText?: string) => void;
  // Add (no id) or update (with id) one item in a list. `logText` goes to the audit log.
  saveItem: <K extends ListName>(list: K, item: Omit<SettingsLists[K], "id"> & { id?: string }, logText: string) => void;
  deleteItems: (list: ListName, ids: string[], logText: string) => void;
  updateAgentQuietly: (id: string, changes: Partial<SettingsAgent>) => void; // no audit log (e.g. status)
  log: (action: string) => void;
}

const ME = "Alex Mercer"; // the logged-in admin (demo)
let idCounter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now()}-${idCounter++}`;

export const useSettingsStore = create<SettingsState>((set, get) => ({
  account: MOCK_ACCOUNT,
  agents: MOCK_AGENTS,
  teams: MOCK_TEAMS,
  labels: MOCK_LABELS,
  attributes: MOCK_ATTRIBUTES,
  automations: MOCK_AUTOMATIONS,
  macros: MOCK_MACROS,
  cannedResponses: MOCK_CANNED,
  slaPolicies: MOCK_SLA,
  assignmentPolicies: MOCK_ASSIGNMENT,
  templates: MOCK_TEMPLATES,
  customRoles: MOCK_ROLES,
  auditLogs: MOCK_AUDIT,

  // Newest first
  log: (action) => set({ auditLogs: [{ id: newId("log"), actor: ME, action, createdAt: new Date().toISOString() }, ...get().auditLogs] }),

  updateAccount: (changes, logText = "Updated account settings") => {
    set({ account: { ...get().account, ...changes } });
    get().log(logText);
  },

  saveItem: (list, item, logText) => {
    const current = get()[list] as unknown as { id: string }[];
    const next = item.id ? current.map((x) => (x.id === item.id ? { ...x, ...item } : x)) : [...current, { ...item, id: newId(list) }];
    set({ [list]: next } as Partial<SettingsState>);
    get().log(logText);
  },

  deleteItems: (list, ids, logText) => {
    const current = get()[list] as unknown as { id: string }[];
    set({ [list]: current.filter((x) => !ids.includes(x.id)) } as Partial<SettingsState>);
    get().log(logText);
  },

  updateAgentQuietly: (id, changes) => set({ agents: get().agents.map((a) => (a.id === id ? { ...a, ...changes } : a)) }),
}));
