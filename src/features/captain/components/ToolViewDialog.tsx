"use client";

import type { CustomTool } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const AUTH_LABEL = { none: "None", bearer: "Bearer Token", basic: "Basic Auth", api_key: "API Key" };

// "Custom Tool Details": read-only view of a tool
export function ToolViewDialog({ tool, onClose }: { tool: CustomTool; onClose: () => void }) {
  const rows: [string, React.ReactNode][] = [
    ["Description", tool.description || "—"],
    ["Request", <span key="r" className="font-mono">{tool.method} {tool.endpointUrl}</span>],
    ["Authentication", AUTH_LABEL[tool.authType]],
    ["Email verification", tool.requireEmailVerification ? "Required" : "Not required"],
    ["Headers", tool.headers.length ? tool.headers.map((h) => `${h.name}: ${h.value}`).join(", ") : "—"],
    ["Parameters", tool.parameters.length ? tool.parameters.map((p) => `${p.name} (${p.type}${p.required ? ", required" : ""})`).join(", ") : "—"],
  ];

  return (
    <Dialog open onClose={onClose} size="lg" title="Custom Tool Details" description={tool.title} footer={<div className="flex justify-end"><Button onClick={onClose}>Close</Button></div>}>
      <dl className="space-y-2 text-[12px]">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[140px_1fr] gap-2">
            <dt className="text-theme-text-muted">{label}</dt>
            <dd className="text-theme-text-primary break-all">{value}</dd>
          </div>
        ))}
        {(tool.requestTemplate || tool.responseTemplate) && (
          <div className="pt-2 space-y-2">
            <p className="font-semibold text-theme-text-primary">Request and response</p>
            {tool.requestTemplate && <pre className="p-2 rounded-lg bg-theme-cardalt text-[11px] font-mono whitespace-pre-wrap">{tool.requestTemplate}</pre>}
            {tool.responseTemplate && <pre className="p-2 rounded-lg bg-theme-cardalt text-[11px] font-mono whitespace-pre-wrap">{tool.responseTemplate}</pre>}
          </div>
        )}
      </dl>
    </Dialog>
  );
}
