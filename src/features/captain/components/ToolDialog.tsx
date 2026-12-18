"use client";

import { useState } from "react";
import type { CustomTool, ToolParameter } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";

type Draft = Omit<CustomTool, "id" | "assistantId" | "enabled">;

const MAX_NAME = 55;
const EMPTY: Draft = {
  title: "",
  description: "",
  method: "GET",
  endpointUrl: "",
  authType: "none",
  authConfig: {},
  requireEmailVerification: false,
  headers: [],
  parameters: [],
  requestTemplate: "",
  responseTemplate: "",
};

const codeClass =
  "w-full p-2 rounded-lg bg-theme-card border border-theme-border-rim text-[11.5px] font-mono text-theme-text-primary focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-y";

// "Create Custom Tool" (no tool passed) or "Edit Custom Tool"
export function ToolDialog({ tool, open, onClose }: { tool?: CustomTool; open: boolean; onClose: () => void }) {
  const { currentAssistantId } = useCaptainAssistants();
  const { saveTool, testTool, isTestingTool, isSaving } = useCaptainActions();
  const [draft, setDraft] = useState<Draft>(tool ?? EMPTY);
  const [showErrors, setShowErrors] = useState(false);
  const [testResult, setTestResult] = useState("");
  const [riskWarning, setRiskWarning] = useState("");

  const change = (changes: Partial<Draft>) => {
    setDraft({ ...draft, ...changes });
    setTestResult("");
  };

  // ----- validation -----
  const headerNames = draft.headers.map((h) => h.name.trim().toLowerCase());
  const errors = {
    title: !draft.title.trim() ? "Tool name is required" : draft.title.length > MAX_NAME ? `Tool name must be ${MAX_NAME} characters or fewer` : "",
    url: !/^https:\/\/\S+/.test(draft.endpointUrl.trim()) ? "Valid https:// URL is required" : "",
    headers: headerNames.some((n) => !n) ? "Header name is required" : new Set(headerNames).size !== headerNames.length ? "Header names must be unique" : "",
    params: draft.parameters.some((p) => !p.name.trim()) ? "Parameter name is required" : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);

  // ----- risk check: tools that touch customer data should require email verification -----
  const riskOf = (): string => {
    if (draft.requireEmailVerification) return "";
    const text = `${draft.title} ${draft.description} ${draft.endpointUrl}`.toLowerCase();
    if (draft.method === "POST" && /order|customer|account|return|refund|address/.test(text))
      return "This tool looks like it reads or changes customer data. Require email verification so only a verified customer can use it.";
    if (/order|customer|account|email/.test(text)) return "This tool may return customer data. Consider requiring email verification.";
    return "";
  };

  const doSave = async () => {
    if (!currentAssistantId) return;
    const ok = await saveTool({ ...draft, assistantId: tool?.assistantId ?? currentAssistantId, id: tool?.id });
    if (!ok) return;
    setRiskWarning("");
    if (!tool) setDraft(EMPTY);
    setShowErrors(false);
    onClose();
  };

  const save = () => {
    if (hasErrors) return setShowErrors(true);
    const risk = riskOf();
    if (risk) return setRiskWarning(risk);
    void doSave();
  };

  // ----- live "Test connection" via Nest backend -----
  const canTest = !!tool?.id && !draft.endpointUrl.includes("{{") && !draft.requestTemplate.trim() && !errors.url;
  const test = async () => {
    if (!tool?.id) return;
    try {
      const res = await testTool({ id: tool.id });
      setTestResult(
        res.ok
          ? `✓ Endpoint returned HTTP ${res.status ?? 200}`
          : `✗ ${res.error || `HTTP ${res.status ?? "error"}`}`,
      );
    } catch {
      setTestResult("✗ Connection failed");
    }
  };

  // ----- rows helpers -----
  const setHeader = (i: number, changes: Partial<{ name: string; value: string }>) =>
    change({ headers: draft.headers.map((h, idx) => (idx === i ? { ...h, ...changes } : h)) });
  const setParam = (i: number, changes: Partial<ToolParameter>) =>
    change({ parameters: draft.parameters.map((p, idx) => (idx === i ? { ...p, ...changes } : p)) });

  return (
    <>
      <Dialog
        open={open && !riskWarning}
        onClose={onClose}
        size="lg"
        title={tool ? "Edit Custom Tool" : "Create Custom Tool"}
        description="Configure your custom tool to connect with external APIs"
        footer={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon="network_check" onClick={test} disabled={!canTest || isTestingTool} title={!tool?.id ? "Save this tool first to test its connection." : canTest ? "" : "Testing is only available for https:// endpoints without templates or request bodies."}>
              {isTestingTool ? "Testing..." : "Test connection"}
            </Button>
            {testResult && <span className={`text-[12px] ${testResult.startsWith("✓") ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}`}>{testResult}</span>}
            <Button variant="secondary" className="ml-auto" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={save} disabled={isSaving}>{tool ? "Update" : "Create"}</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Tool Name" error={showErrors ? errors.title : ""}>
            <Input value={draft.title} onChange={(e) => change({ title: e.target.value })} placeholder="Order Lookup" className="h-8 w-full" />
          </FormField>
          <FormField label="Description">
            <Input value={draft.description} onChange={(e) => change({ description: e.target.value })} placeholder="Looks up order details by order ID" className="h-8 w-full" />
          </FormField>

          <div className="grid grid-cols-[110px_1fr] gap-2">
            <FormField label="Method">
              <Select value={draft.method} onChange={(e) => change({ method: e.target.value as Draft["method"] })} className="h-8 w-full">
                <option value="GET">GET</option>
                <option value="POST">POST</option>
              </Select>
            </FormField>
            <FormField label="Endpoint URL" error={showErrors ? errors.url : ""}>
              <Input value={draft.endpointUrl} onChange={(e) => change({ endpointUrl: e.target.value })} placeholder="https://api.example.com/orders/{{ order_id }}" className="h-8 w-full font-mono" />
            </FormField>
          </div>

          {/* Authentication */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-theme-text-primary">Authentication Type</span>
            {tool?.hasKey && draft.authType !== "none" && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-semibold">
                Key saved
              </span>
            )}
          </div>
          <Select value={draft.authType} onChange={(e) => change({ authType: e.target.value as Draft["authType"], authConfig: {} })} className="h-8 w-full" aria-label="Authentication Type">
            <option value="none">None</option>
            <option value="bearer">Bearer Token</option>
            <option value="basic">Basic Auth</option>
            <option value="api_key">API Key</option>
          </Select>
          {draft.authType === "bearer" && (
            <Input type="password" value={draft.authConfig.token ?? ""} onChange={(e) => change({ authConfig: { token: e.target.value } })} placeholder={tool?.hasKey ? "Key saved — leave blank to keep existing token" : "Enter your bearer token"} className="h-8 w-full" aria-label="Bearer Token" />
          )}
          {draft.authType === "basic" && (
            <div className="grid grid-cols-2 gap-2">
              <Input value={draft.authConfig.username ?? ""} onChange={(e) => change({ authConfig: { ...draft.authConfig, username: e.target.value } })} placeholder="Enter username" className="h-8" aria-label="Username" />
              <Input type="password" value={draft.authConfig.password ?? ""} onChange={(e) => change({ authConfig: { ...draft.authConfig, password: e.target.value } })} placeholder={tool?.hasKey ? "Key saved — leave blank to keep password" : "Enter password"} className="h-8" aria-label="Password" />
            </div>
          )}
          {draft.authType === "api_key" && (
            <div className="grid grid-cols-2 gap-2">
              <Input value={draft.authConfig.headerName ?? ""} onChange={(e) => change({ authConfig: { ...draft.authConfig, headerName: e.target.value } })} placeholder="X-API-Key" className="h-8" aria-label="Header Name" />
              <Input type="password" value={draft.authConfig.headerValue ?? ""} onChange={(e) => change({ authConfig: { ...draft.authConfig, headerValue: e.target.value } })} placeholder={tool?.hasKey ? "Key saved — leave blank to keep value" : "Enter API key value"} className="h-8" aria-label="Header Value" />
            </div>
          )}

          <div className="flex items-start gap-3">
            <Switch checked={draft.requireEmailVerification} onCheckedChange={(on) => change({ requireEmailVerification: on })} label="Require email verification" />
            <div>
              <p className="text-[12.5px] font-medium text-theme-text-primary">Require email verification</p>
              <p className="text-[11.5px] text-theme-text-muted">Captain can use this tool only after the customer verifies their email with a one-time code.</p>
            </div>
          </div>

          {/* Headers */}
          <div className="space-y-1.5">
            <p className="text-[12px] font-medium text-theme-text-primary">Headers</p>
            <p className="text-[11px] text-theme-text-muted">Static headers sent with every request. Use Authentication for credentials.</p>
            {draft.headers.map((header, i) => (
              <div key={i} className="flex gap-2">
                <Input value={header.name} onChange={(e) => setHeader(i, { name: e.target.value })} placeholder="Header name (e.g., cal-api-version)" className="h-8 flex-1" aria-label="Header name" />
                <Input value={header.value} onChange={(e) => setHeader(i, { value: e.target.value })} placeholder="Header value" className="h-8 flex-1" aria-label="Header value" />
                <Button size="icon" variant="ghost" icon="delete" title="Remove header" onClick={() => change({ headers: draft.headers.filter((_, idx) => idx !== i) })} />
              </div>
            ))}
            {showErrors && errors.headers && <p className="text-[11px] text-rose-500">{errors.headers}</p>}
            <Button size="sm" variant="secondary" icon="add" onClick={() => change({ headers: [...draft.headers, { name: "", value: "" }] })}>
              Add Header
            </Button>
          </div>

          {/* Parameters */}
          <div className="space-y-1.5">
            <p className="text-[12px] font-medium text-theme-text-primary">Parameters</p>
            <p className="text-[11px] text-theme-text-muted">Define the parameters that will be extracted from user queries</p>
            {draft.parameters.map((param, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Input value={param.name} onChange={(e) => setParam(i, { name: e.target.value })} placeholder="Parameter name (e.g., order_id)" className="h-8 w-44" aria-label="Parameter name" />
                <Select value={param.type} onChange={(e) => setParam(i, { type: e.target.value as ToolParameter["type"] })} className="h-8" aria-label="Type">
                  {["string", "number", "boolean", "array", "object"].map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </Select>
                <Input value={param.description} onChange={(e) => setParam(i, { description: e.target.value })} placeholder="Description of the parameter" className="h-8 flex-1" aria-label="Parameter description" />
                <label className="flex items-center gap-1 text-[11.5px] text-theme-text-secondary">
                  <input type="checkbox" checked={param.required} onChange={(e) => setParam(i, { required: e.target.checked })} />
                  Required
                </label>
                <Button size="icon" variant="ghost" icon="delete" title="Remove parameter" onClick={() => change({ parameters: draft.parameters.filter((_, idx) => idx !== i) })} />
              </div>
            ))}
            {showErrors && errors.params && <p className="text-[11px] text-rose-500">{errors.params}</p>}
            <Button size="sm" variant="secondary" icon="add" onClick={() => change({ parameters: [...draft.parameters, { name: "", type: "string", description: "", required: false }] })}>
              Add Parameter
            </Button>
          </div>

          {/* Templates */}
          <div className="space-y-2">
            <p className="text-[12px] font-medium text-theme-text-primary">Templates</p>
            <p className="text-[11px] text-theme-text-muted">Supports Liquid syntax, like {"{{ order_id }}"} or {"{{ response.status }}"}.</p>
            <FormField label="Request Body Template (Optional)">
              <textarea rows={3} value={draft.requestTemplate} onChange={(e) => change({ requestTemplate: e.target.value })} placeholder={'{\n  "order_id": "{{ order_id }}"\n}'} className={codeClass} />
            </FormField>
            <FormField label="Response Template (Optional)">
              <textarea rows={2} value={draft.responseTemplate} onChange={(e) => change({ responseTemplate: e.target.value })} placeholder="Order {{ order_id }} status: {{ status }}" className={codeClass} />
            </FormField>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={!!riskWarning}
        title="Save without email verification?"
        description={riskWarning}
        confirmLabel="Save anyway"
        onConfirm={doSave}
        onCancel={() => setRiskWarning("")}
      />
    </>
  );
}
