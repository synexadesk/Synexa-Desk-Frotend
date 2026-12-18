# Inbox Frontend

Next.js frontend application for Shopify Management Inbox.

> 📘 **Shopify Chat Widget Integration & UI Redesign Guide**: For full documentation on the Shopify Widget realtime API, in-memory store architecture, client scripts, and hero video phone mockup, see [WIDGET_INTEGRATION_README.md](./WIDGET_INTEGRATION_README.md).

---

## 📁 Project Directory Structure

Every developer and AI assistant working on design, UI components, or architectural changes **MUST** strictly adhere to this structure as the base layer.

```text
inbox-frontend/
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.example                      # NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WS_URL
├── Dockerfile
│
├── public/                           # logos, channel icons
│
└── src/
    ├── app/                          # routes & Next.js App Router
    │   ├── layout.tsx
    │   ├── auth/                     # authentication route
    │   │   └── page.tsx              # split-screen login (Platform branding + credentials)
    │   ├── (app)/                    # logged-in shell: nav rail + top bar
    │   │   ├── tickets/
    │   │   │   └── page.tsx          # composes the ticket components (4 columns)
    │   │   ├── inbox/page.tsx        # redirects to /tickets
    │   │   ├── customers/
    │   │   │   ├── page.tsx
    │   │   │   └── [customerId]/page.tsx
    │   │   ├── analytics/
    │   │   │   ├── page.tsx          # overview
    │   │   │   ├── operations/
    │   │   │   ├── ai-performance/
    │   │   │   ├── team/
    │   │   │   └── customers/
    │   │   ├── knowledge/
    │   │   │   ├── page.tsx          # documents
    │   │   │   ├── gaps/
    │   │   │   └── sandbox/
    │   │   ├── automations/
    │   │   ├── tasks/
    │   │   └── settings/
    │   │       ├── ai/
    │   │       ├── team/
    │   │       ├── channels/
    │   │       ├── sla-and-hours/
    │   │       ├── saved-replies/
    │   │       └── audit-log/
    │
    ├── features/                     # One folder per product area (feature-driven architecture)
    │   ├── auth/                     # AuthScreen, LoginForm, PlatformHero, useAuthForm, api.ts
    │   ├── tickets/
    │   │   ├── components/           # TicketList, TicketFilterMenu, TicketHeader, TicketComposer, TicketProperties...
    │   │   ├── hooks/                # useTicketStore, useSelectedTicket, useNow
    │   │   ├── constants.ts          # statuses, views, agents, teams
    │   │   └── mockData.ts           # demo tickets until the backend is connected
    │   ├── customer/                 # CustomerCard, timeline, tags
    │   ├── shopify/                  # OrderCard, TrackingTimeline, ActionDialogs
    │   ├── ai/                       # SuggestionCard, ConfidenceBadge, SourceChips, SettingsForm
    │   ├── analytics/                # KpiCard, charts, filters, reports
    │   ├── knowledge/
    │   ├── automations/              # rule builder
    │   ├── assignment/
    │   ├── tasks/
    │   └── team/
    │
    ├── components/
    │   ├── ui/                       # buttons, inputs, dialogs, tables (shadcn/ui style primitives)
    │   ├── layout/                   # NavRail, TopBar, StoreSwitcher
    │   └── common/                   # ChannelBadge, Avatar, EmptyState, ErrorState
    │
    ├── lib/
    │   ├── api-client.ts             # fetch wrapper, adds auth header
    │   ├── socket.ts                 # Socket.io client
    │   ├── query-client.ts           # TanStack Query setup
    │   ├── format.ts                 # dates, currency (Rs.), durations
    │   └── constants.ts
    │
    ├── providers/                    # QueryProvider, SocketProvider, ThemeProvider, AuthProvider
    ├── stores/                       # small client state (active store, filters, drafts) via Zustand
    ├── types/                        # API types (generated or shared with backend)
    └── styles/                       # globals.css, theme tokens (light + dark)
```

---

## 📐 Development & Architectural Rules

### 1. Structure as the Base Layer
- **Strict Adherence:** All new routes, components, hooks, stores, and utilities must be placed in their designated folders according to the directory structure above.
- **Do Not Pollute Root or App Folder:** Route files inside `src/app/` should remain lightweight, composing feature components rather than defining deep business logic directly in route files.

### 2. Feature-Driven Organization (`src/features/*`)
- Each major domain (`tickets`, `customer`, `shopify`, `ai`, `analytics`, `knowledge`, `automations`, `assignment`, `tasks`, `team`) has its own encapsulated feature folder containing:
  - `components/`: UI components specific to that domain.
  - `hooks/`: Domain-specific React hooks (e.g., query/mutation hooks, event handlers).
  - `api.ts`: API call definitions and fetch wrappers for the domain.

### 3. Component Hierarchy
- `src/components/ui/`: Atomic, reusable base design system components (Button, Input, Dialog, Dropdown, Table, Badge).
- `src/components/layout/`: Structural layout components such as `NavRail`, `TopBar`, and `StoreSwitcher`.
- `src/components/common/`: Shared domain-agnostic UI patterns (e.g. `ChannelBadge`, `Avatar`, `EmptyState`, `ErrorState`).
- `src/features/[feature]/components/`: Domain-specific feature components.

### 4. State Management & Data Fetching
- **Server State:** Handled via TanStack Query (`@tanstack/react-query`) with cache invalidation patterns.
- **Real-Time Events:** Handled via Socket.io client (`src/lib/socket.ts` and `SocketProvider`).
- **Client/UI State:** Handled via lightweight Zustand stores (`src/stores/`) for state such as active store, filters, search queries, and message drafts.

### 5. Formatting & Utility Standards
- Currency formatting must support Pakistani Rupee (`Rs.`) and standard localized currencies in `src/lib/format.ts`.
- Dates and durations must use standard helpers in `src/lib/format.ts`.
- API calls must go through `src/lib/api-client.ts` to automatically attach authentication headers.

### 6. Design & Aesthetic Standards
- Modern, clean, and responsive interface matching enterprise-grade inbox standards.
- Light and dark theme support using CSS tokens and Tailwind utilities.
- Micro-interactions, skeleton loaders, and clear empty/error states on all data-driven views.

---

## 📖 Live Widget Integration Architecture
For the complete technical breakdown of the two-way live messaging pipeline between Shopify storefronts and the OmniDesk Inbox via Cloudflare Tunnel, refer to:
👉 [**WIDGET_INTEGRATION_README.md**](./WIDGET_INTEGRATION_README.md)


---

## 🔌 Backend connection (`inbox-backend/nest-service`)

**Run:** start the backend (`cd ../inbox-backend/nest-service && npm run start:dev`, port 4000), then `npm run dev` here.
`.env.local` holds the backend address (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`). Demo login: `alex@abcfashion.pk` / `password123`.

**Rule: one hook file per feature** talks to the backend. Screens only call these hooks, never `fetch` themselves.

| Feature | Hook file | Backend routes |
|---|---|---|
| Login | `features/auth/hooks/useAuthApi.ts` | `/auth/login`, `/auth/logout` |
| Tickets + messages + live | `features/tickets/hooks/useTickets.ts` | `/tickets`, `/tickets/:id/messages`, drafts, retry, Socket.io |
| Contacts | `features/contacts/hooks/useContacts.ts` | `/contacts`, labels, notes |
| Inboxes (+ Connect, email, Shopify) | `features/settings/hooks/useInboxes.ts` | `/inboxes`, `/inboxes/:id/connect`, `/inboxes/:id/email-settings`, `/shopify/connect` |
| Agents | `features/settings/hooks/useAgents.ts` | `/agents` |
| Teams | `features/settings/hooks/useTeams.ts` | `/teams` |
| Labels | `features/settings/hooks/useLabels.ts` | `/labels` |
| Saved replies | `features/settings/hooks/useCannedResponses.ts` | `/canned-responses` |
| Account | `features/settings/hooks/useAccount.ts` | `/account` |
| Shopify orders | `features/shopify/hooks/useShopifyOrders.ts` | `/shopify/orders` |
| Super Admin | `features/super-admin/hooks/useSuperAdmin.ts` | `/super-admin/*` (dashboard, accounts, users + log in as, bots, apps, settings, monitor) |

Each hook file has the same 3 parts:
1. **What the backend sends** (`interface Api…`) and a small function that turns it into the type the screens already use.
2. **Reading:** `useX()` with TanStack Query (`useQuery`).
3. **Changing:** `useXActions()` with `useMutation`; after a change the list is loaded again; errors appear as a toast (`stores/toast-store.ts`).

**How data moves**
```
Screen → hook (useTickets) → apiRequest (lib/api-client.ts) → backend :4000 → Postgres
        ← TanStack Query keeps the answer ← JSON
Live:  backend Socket.io event (lib/socket.ts) → the hook reloads what changed → the screen updates by itself
```
- `lib/api-client.ts` adds the login token + store id (`x-tenant-id`) to every call and renews the token when it runs out.
- `providers/AuthProvider.tsx` keeps the session (localStorage), fills the store switcher, connects the socket.
- Campaigns, Calls and Help Center show "Coming soon" (a `layout.tsx` in each section).
- Screens with no backend yet (Reports, Captain, segments, companies…) still use their demo stores.
