"use client";

import { useEffect, useRef, useState } from "react";
import type { DashboardApp } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { useDashboardApps } from "@/features/settings/hooks/useIntegrations";
import { useSelectedTicket } from "../hooks/useSelectedTicket";

// Right panel → Apps: the store's own pages (Settings → Integrations → Dashboard apps), opened for this ticket.
// Hidden when the store has none.
export function TicketDashboardApps() {
  const { ticket } = useSelectedTicket();
  const { apps } = useDashboardApps();
  const [openApp, setOpenApp] = useState<DashboardApp | null>(null);
  if (!ticket || apps.length === 0) return null;

  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-3 space-y-2">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Apps</h3>
      <ul className="space-y-1">
        {apps.map((app) => (
          <li key={app.id}>
            <button
              type="button"
              onClick={() => setOpenApp(app)}
              className="w-full flex items-center gap-1.5 px-2 h-7 rounded-md text-[11.5px] font-semibold text-theme-text-secondary hover:bg-theme-subtle cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">dashboard_customize</span>
              <span className="truncate">{app.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {openApp && <AppWindow app={openApp} onClose={() => setOpenApp(null)} />}
    </section>
  );
}

// The app's page in a window. It gets the ticket + customer with postMessage({ event: "appContext", data }),
// when it loads and whenever it asks with postMessage("omnidesk-dashboard-app:fetch-info"). Only sent to the app's own address.
function AppWindow({ app, onClose }: { app: DashboardApp; onClose: () => void }) {
  const { ticket, customer } = useSelectedTicket();
  const frame = useRef<HTMLIFrameElement>(null);
  const origin = new URL(app.url).origin;

  const sendContext = () => {
    if (!ticket) return;
    const data = {
      ticket: { id: ticket.id, number: ticket.number, subject: ticket.subject, status: ticket.status, channel: ticket.channel },
      contact: customer ? { id: customer.id, name: customer.name, email: customer.email ?? null, phone: customer.phone ?? null } : null,
    };
    frame.current?.contentWindow?.postMessage({ event: "appContext", data }, origin);
  };

  // The app asks for the details again (e.g. after it reloaded its own data)
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === origin && e.source === frame.current?.contentWindow && e.data === "omnidesk-dashboard-app:fetch-info") sendContext();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  });

  return (
    <Dialog open onClose={onClose} size="lg" title={app.name} description={app.url}>
      <iframe
        ref={frame}
        src={app.url}
        title={app.name}
        onLoad={sendContext}
        sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
        className="w-full h-[65vh] rounded-lg border border-theme-border-subtle bg-white"
      />
    </Dialog>
  );
}
