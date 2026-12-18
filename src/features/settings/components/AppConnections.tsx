"use client";

import Link from "next/link";
import { useInboxes } from "../hooks/useInboxes";

// "built" = works today · "ai" = comes with the AI part · "later" = not built yet (each one is its own project)
const APPS = [
  { id: "shopify", name: "Shopify", icon: "shopping_bag", description: "See customer orders and tracking next to every ticket.", state: "built" },
  { id: "openai", name: "OpenAI", icon: "auto_awesome", description: "Reply suggestions, summaries and tone fixes for agents.", state: "ai" },
  { id: "slack", name: "Slack", icon: "tag", description: "Get new tickets in a Slack channel and reply from there.", state: "later" },
  { id: "google_translate", name: "Google Translate", icon: "translate", description: "Translate customer messages into your language.", state: "later" },
  { id: "linear", name: "Linear", icon: "bug_report", description: "Create Linear issues from tickets that need a developer.", state: "later" },
  { id: "notion", name: "Notion", icon: "article", description: "Search your Notion pages from a ticket.", state: "later" },
  { id: "dialogflow", name: "Dialogflow", icon: "smart_toy", description: "Let a Dialogflow bot answer before your team.", state: "later" },
  { id: "dyte", name: "Dyte", icon: "videocam", description: "Start a video call with the customer from a ticket.", state: "later" },
] as const;

// App cards. Only real connections get a button: Shopify connects through a Shopify inbox.
// Until an app is built, its card says so (no pretend "Connect"). Webhooks below work for any other tool.
export function AppConnections() {
  const { inboxes } = useInboxes();
  const shopifyConnected = inboxes.some((i) => i.channel === "shopify" && i.connectionStatus === "connected");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {APPS.map((app) => (
        <div key={app.id} className="flex items-start gap-3 p-4 rounded-xl bg-theme-card border border-theme-border-rim">
          <span className="w-9 h-9 rounded-lg bg-theme-subtle flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-[20px] text-theme-text-secondary">{app.icon}</span>
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-theme-text-primary">
              {app.name}
              {app.state === "built" && shopifyConnected && <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Connected</Badge>}
              {app.state === "ai" && <Badge className="bg-violet-500/10 text-violet-700 dark:text-violet-300">With the AI part</Badge>}
              {app.state === "later" && <Badge className="bg-theme-subtle text-theme-text-muted">Coming soon</Badge>}
            </p>
            <p className="text-[11.5px] text-theme-text-muted">{app.description}</p>
          </div>
          {app.state === "built" && (
            <Link href="/settings/inboxes" className="h-7 px-3 rounded-md border border-theme-border-rim text-[11.5px] font-semibold text-theme-text-primary hover:bg-theme-subtle flex items-center">
              {shopifyConnected ? "Manage" : "Connect"}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

function Badge({ className, children }: { className: string; children: string }) {
  return <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${className}`}>{children}</span>;
}
