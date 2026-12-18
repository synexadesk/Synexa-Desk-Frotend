// Everything the tickets page uses, so page.tsx needs only one import

// Column 1 (has the search box, filter button and channel tabs inside)
export { TicketList } from "./TicketList";

// Column 2
export { TicketHeader } from "./TicketHeader";
export { TicketMessages } from "./TicketMessages";
export { TicketComposer } from "./TicketComposer";

// Column 3
export { TicketProperties } from "./TicketProperties";
export { CustomerCard } from "./CustomerCard";
export { CustomerOrders } from "./CustomerOrders";
export { CustomerTickets } from "./CustomerTickets";
export { TicketDashboardApps } from "./TicketDashboardApps"; // Settings → Integrations → Dashboard apps

// Not visible
export { TicketsLive } from "./TicketsLive";
export { TicketAlerts } from "./TicketAlerts";
export { TicketMacros } from "./TicketMacros";
