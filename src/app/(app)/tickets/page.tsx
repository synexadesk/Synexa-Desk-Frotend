import {
  TicketList,
  TicketHeader,
  TicketMessages,
  TicketComposer,
  TicketProperties,
  TicketMacros,
  CustomerCard,
  CustomerOrders,
  CustomerTickets,
  TicketDashboardApps,
  TicketsLive,
} from "@/features/tickets/components";

export default function TicketsPage() {
  return (
    <div className="flex h-full w-full overflow-hidden bg-theme-canvas">
      {/* Column 1: search, filter (My open, Pending...), channel tabs (WhatsApp, Instagram...) and the tickets */}
      <TicketList />

      {/* Column 2: the open ticket */}
      <section className="flex-1 min-w-0 flex flex-col">
        <TicketHeader />
        <TicketMessages />
        <TicketComposer />
      </section>

      {/* Column 3: ticket properties, macros, customer info + the store's own apps */}
      <aside className="w-72 flex-shrink-0 overflow-y-auto p-2.5 space-y-2.5 bg-theme-panel border-l border-theme-border-subtle">
        <TicketProperties />
        <TicketMacros />
        <CustomerCard />
        <CustomerOrders />
        <CustomerTickets />
        <TicketDashboardApps />
      </aside>

      {/* Live updates (Socket.io) */}
      <TicketsLive />
    </div>
  );
}
