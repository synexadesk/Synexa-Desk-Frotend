# 🚀 Shopify Widget to OmniDesk Inbox: Complete End-to-End Architecture & Data Flow

> **Summary:** Complete technical reference and architecture blueprint of the two-way live messaging pipeline between the **Shopify Storefront Widget** (`snippets/help-widget.liquid`) and the **OmniDesk Agent Inbox** (`/inbox`), routed securely through a **Cloudflare Tunnel**, an in-memory persistence store, and intelligent auto-reply dispatch.

---

## 📑 Table of Contents
1. [Architecture Overview & Bird's-Eye View](#-architecture-overview--birds-eye-view)
2. [End-to-End Sequence Diagram](#-end-to-end-sequence-diagram)
3. [The 8-Hop Data Lifecycle (Hop-by-Hop Breakdown)](#-the-8-hop-data-lifecycle)
   - [Hop 1: Shopify Storefront (Browser Layer)](#hop-1-shopify-storefront-browser-layer)
   - [Hop 2: Cloudflare Tunnel Transit (Terminal Layer)](#hop-2-cloudflare-tunnel-transit-terminal-layer)
   - [Hop 3: Next.js API Gateway & CORS (`route.ts`)](#hop-3-nextjs-api-gateway--cors-routets)
   - [Hop 4: In-Memory Storage Engine (`widgetStore.ts`)](#hop-4-in-memory-storage-engine-widgetstorets)
   - [Hop 5: Smart Auto-Reply / AI Auto-Message Dispatch](#hop-5-smart-auto-reply--ai-auto-message-dispatch)
   - [Hop 6: OmniDesk Platform Inbox Sync (`/inbox`)](#hop-6-omnidesk-platform-inbox-sync-inbox)
   - [Hop 7: Support Agent Response Dispatch](#hop-7-support-agent-response-dispatch)
   - [Hop 8: Return Trip & Delivery to Shopify Storefront](#hop-8-return-trip--delivery-to-shopify-storefront)
4. [API Endpoints Reference & Payloads](#-api-endpoints-reference--payloads)
5. [Storage Layer Deep Dive (In-Memory vs Database Migration)](#-storage-layer-deep-dive)
6. [Shopify Theme Configuration (`help-widget.liquid`)](#-shopify-theme-configuration-help-widgetliquid)
7. [Terminal Commands & Production Runbook](#-terminal-commands--production-runbook)
8. [Auth Screen Video & Phone Frame Reference](#-auth-screen-video--phone-frame-reference)

---

## 🏗 Architecture Overview & Bird's-Eye View

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                           1. SHOPIFY STOREFRONT                                │
│                     (Browser: snippets/help-widget.liquid)                     │
│  - Customer writes message: "Where is my order #1001?"                         │
│  - Saves in localStorage (`hw_vid`, `nh_widget_v1`)                            │
└──────────────────────────────────────┬─────────────────────────────────────────┘
                                       │ 
                                       │ HTTP POST /api/widget/messages
                                       │ (Public Internet Request)
                                       ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                       2. CLOUDFLARE EDGE & TUNNEL                              │
│       https://loud-matter-fort-highlighted.trycloudflare.com                   │
│  - Receives request on Cloudflare's global edge network                        │
│  - Forwards packets via encrypted multiplexed tunnel into local machine daemon  │
└──────────────────────────────────────┬─────────────────────────────────────────┘
                                       │
                                       │ Forwarded to localhost:3001
                                       ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                   3. LOCAL TERMINAL (cloudflared daemon)                       │
│             Command: cloudflared tunnel --url http://localhost:3001            │
│  - Receives incoming stream and proxies it directly to local Next.js server    │
└──────────────────────────────────────┬─────────────────────────────────────────┘
                                       │
                                       │ HTTP Loopback
                                       ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                    4. NEXT.JS APP ROUTER API GATEWAY                           │
│        src/app/api/widget/messages/route.ts (CORS + Validation)                │
│  - Handles CORS preflight (OPTIONS: Access-Control-Allow-Origin: *)            │
│  - Validates `storeKey`, `visitorId`, `text`                                   │
└──────────────────────────────────────┬─────────────────────────────────────────┘
                                       │
                                       ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                5. STORAGE ENGINE: `widgetStore` (In-Memory RAM)                │
│                           src/lib/widget-store.ts                              │
│  - Attached to `globalThis` (survives dev server hot reloads)                  │
│  - Upserts conversation by (storeKey + visitorId)                              │
│  - Appends customer message (`direction: "in"`)                                │
│                                                                                │
│  ┌──────────────────────────────────────────────────────────────────────────┐  │
│  │ ⚡ AUTO-MSG / AI TRIGGER ENGINE:                                         │  │
│  │ If text matches ("order" | "track" | "shipping"):                        │  │
│  │   --> Automatically queues AI Auto-Reply (`direction: "out"`) in store   │  │
│  │ Else:                                                                    │  │
│  │   --> Storefront local bot informs customer that human agent will reply   │  │
│  └──────────────────────────────────────────────────────────────────────────┘  │
└───────────────────────┬───────────────────────────────▲────────────────────────┘
                        │                               │
       Poll every 2.5s  │                               │ Agent clicks Send
  GET /api/widget/inbox-sync                            │ POST /api/widget/inbox-sync
                        ▼                               │
┌───────────────────────────────────────────────────────┴────────────────────────┐
│                        6. OMNIDESK AGENT INBOX                                 │
│                  src/app/(app)/inbox/page.tsx & /inbox                         │
│  - Ticket appears with badge [Shopify Web Widget] and Store Domain             │
│  - Support Agent reads customer inquiry & auto-reply status                    │
│  - Agent types customized answer and hits "Send"                               │
└────────────────────────────────────────────────────────────────────────────────┘
                        │
                        │ 7. Return Polling (Every 3s)
                        │    GET /api/widget/messages?since=...
                        ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                        8. CUSTOMER CHAT WINDOW                                 │
│  - Snippet receives messages with `direction: "out"`                           │
│  - Deduplicates by ID and renders agent message in customer's chat screen!     │
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 End-to-End Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 🛍 Customer (Shopify Store)
    participant Widget as 📱 help-widget.liquid
    participant Cloudflare as ☁️ Cloudflare Edge
    participant Daemon as 💻 cloudflared (Terminal)
    participant API as ⚡ Next.js API (/api/widget)
    participant Store as 💾 In-Memory Store (RAM)
    participant Inbox as 🖥 Agent Inbox (/inbox)
    actor Agent as 🧑‍💼 Support Agent

    %% Customer sends message
    Customer->>Widget: Types "Where is my order?" & clicks Send
    Widget->>Widget: Save locally in localStorage (nh_widget_v1)
    Widget->>Cloudflare: POST https://xxx.trycloudflare.com/api/widget/messages
    Cloudflare->>Daemon: Tunnel packet to localhost:3001
    Daemon->>API: Forward POST /api/widget/messages
    API->>Store: widgetStore.upsertConversation() + addMessage(in)
    API-->>Widget: { ok: true, id: "msg-123", conversationId: "convo-123" }

    %% Auto-message Trigger
    Note over API,Store: Keyword detected: "order"<br/>OmniCopilot AI triggers after 1000ms
    API->>Store: addMessage(out: "Hello! We found your store session...")

    %% Inbox Sync
    loop Every 2.5s Background Polling
        Inbox->>API: GET /api/widget/inbox-sync
        API->>Store: widgetStore.getAllConversations()
        Store-->>Inbox: Active tickets list + messages
        Inbox->>Inbox: Render Ticket [Shopify Web Widget]
    end

    %% Agent Reply
    Agent->>Inbox: Selects ticket, types "Order is packed!", clicks Send
    Inbox->>API: POST /api/widget/inbox-sync { conversationId, text, agentName }
    API->>Store: widgetStore.replyFromAgent(out)

    %% Widget Polls Replies
    loop Every 3s Polling
        Widget->>Cloudflare: GET /api/widget/messages?since=...
        Cloudflare->>Daemon: Tunnel packet to localhost:3001
        Daemon->>API: GET /api/widget/messages
        API->>Store: widgetStore.getMessagesForVisitor()
        Store-->>Widget: [ { direction: "out", text: "Order is packed!" } ]
        Widget->>Widget: Deduplicate ID & Append to Chat UI
        Widget-->>Customer: Displays Agent's Reply in Chat Bubble!
    end
```

---

## 🪜 The 8-Hop Data Lifecycle

### Hop 1: Shopify Storefront (Browser Layer)
- **Source Code:** Shopify theme file `snippets/help-widget.liquid` (invoked inside `theme.liquid` via `{% render 'help-widget' %}`).
- **Store Identification:**
  - The store's domain is rendered cleanly outside `{% raw %}` via Liquid:
    ```liquid
    window.NH_BOOT = {
      storeKey: "{{ shop.permanent_domain }}" // e.g. "my-brand.myshopify.com"
    };
    ```
- **Visitor Identification:**
  - A unique visitor UUID is checked or created in browser `localStorage`:
    ```javascript
    let visitorId = localStorage.getItem("hw_vid");
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      localStorage.setItem("hw_vid", visitorId);
    }
    ```
- **Local Persistence:**
  - Chat history, unread counters, and open/minimized state live in `localStorage.getItem("nh_widget_v1")` so a customer doesn't lose their conversation when refreshing or navigating product pages.
- **Trigger:**
  - Customer writes message and hits submit -> `send(text)` fires.

---

### Hop 2: Cloudflare Tunnel Transit (Terminal Layer)
- **Why a Tunnel is Essential:**
  - The Shopify store runs in the cloud on `myshopify.com`.
  - Your Next.js backend runs locally on your Mac at `http://localhost:3001`.
  - Browsers on the public web cannot access `localhost:3001` directly.
- **The Tunnel Mechanism:**
  - In your Mac terminal, the following daemon process runs:
    ```bash
    cloudflared tunnel --url http://localhost:3001
    ```
  - Cloudflare creates an encrypted outbound HTTPS tunnel connection and provisions a public hostname, for example:
    `https://loud-matter-fort-highlighted.trycloudflare.com`
  - When the customer's browser sends an HTTP request, Cloudflare's edge server accepts the request, verifies SSL, and securely shuttles the request down the tunnel to the `cloudflared` process on your machine.
  - The local `cloudflared` process translates this into an internal HTTP call to `http://localhost:3001`.

---

### Hop 3: Next.js API Gateway & CORS (`route.ts`)
- **File:** [`src/app/api/widget/messages/route.ts`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/src/app/api/widget/messages/route.ts)
- **CORS Handling:**
  - Because Shopify storefronts run on third-party domains (e.g. `your-store.myshopify.com` or custom domains), browsers send an `OPTIONS` preflight request before `POST`.
  - The route handles `OPTIONS` immediately:
    ```typescript
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    export const OPTIONS = () => new NextResponse(null, { headers: cors });
    ```
- **Validation:**
  - Ensures `storeKey`, `visitorId`, and non-empty `text` are provided; returns HTTP 400 if missing.

---

### Hop 4: In-Memory Storage Engine (`widgetStore.ts`)
- **File:** [`src/lib/widget-store.ts`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/src/lib/widget-store.ts)
- **Where Data is Stored:**
  - **Memory (RAM) Singleton:** Attached to `globalThis.__widgetStore`.
  - Survives Next.js dev server Fast Refresh and route module reloads.
- **Conversation Grouping:**
  - Finds or creates a conversation based on the composite key `(storeKey + visitorId)`.
  - Generates a human-friendly name if none provided (e.g., `"Visitor (90d7)"`).
- **Message Appending:**
  - Saves the message with `direction: "in"` (incoming from customer):
    ```typescript
    {
      id: "msg-1791722868062-ayz0",
      conversationId: "convo-web-1791722868062-5hmz6",
      direction: "in",
      text: "Where is my order #1001?",
      senderName: "Visitor (90d7)",
      createdAt: "2026-10-11T12:47:48.062Z"
    }
    ```

---

### Hop 5: Smart Auto-Reply / AI Auto-Message Dispatch
When the customer message arrives, the route executes an automated intent check:
```typescript
const lowerText = text.toLowerCase();
if (lowerText.includes("order") || lowerText.includes("track") || lowerText.includes("shipping")) {
  setTimeout(() => {
    widgetStore.addMessage({
      conversationId: convo.id,
      direction: "out",
      text: "Hello! We found your store session. An omnichannel support agent has received your request and will follow up shortly.",
      senderName: "OmniCopilot (AI Auto-Reply)",
    });
  }, 1000);
}
```
- **Scenario A (Order / Tracking / Shipping keyword):**
  - OmniCopilot triggers an instant auto-message (`direction: "out"`).
  - The Shopify widget's local bot skips to avoid duplicate greetings.
- **Scenario B (General questions, custom requests):**
  - The local bot in `help-widget.liquid` gives an immediate acknowledgment that the human support team will reply.
  - The conversation is queued in the Inbox for human agent attention.

---

### Hop 6: OmniDesk Platform Inbox Sync (`/inbox`)
- **Backend Sync Endpoint:** [`src/app/api/widget/inbox-sync/route.ts`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/src/app/api/widget/inbox-sync/route.ts)
- **Frontend Store:** [`src/features/inbox/hooks/useInboxStore.ts`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/src/features/inbox/hooks/useInboxStore.ts)
- **Layout Polling:** [`src/features/inbox/components/InboxLayout.tsx`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/src/features/inbox/components/InboxLayout.tsx)
- **How It Works:**
  1. `InboxLayout` sets up a lightweight 2.5-second polling interval:
     ```typescript
     useEffect(() => {
       const interval = setInterval(() => {
         syncWidgetConversations();
       }, 2500);
       return () => clearInterval(interval);
     }, []);
     ```
  2. `syncWidgetConversations()` fetches `GET /api/widget/inbox-sync`.
  3. Transforms widget conversations into omnichannel `Conversation` format:
     - `channel: "web"`
     - Badge display: **`Shopify Web Widget`**
     - Customer Name: e.g. `"Visitor (90d7)"`
     - Metadata: `storeKey: "my-brand.myshopify.com"`
  4. The ticket instantly appears in the Inbox conversation list without a manual page reload!

---

### Hop 7: Support Agent Response Dispatch
- **Agent Action:**
  - A support agent clicks the ticket in the Inbox.
  - Types their answer into the Message Composer: *"Hi! Your package has been dispatched via TCS Express with tracking #99481."*
  - Clicks **Send**.
- **Execution:**
  - `useInboxStore.sendMessage()` calls:
    ```typescript
    fetch("/api/widget/inbox-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: "convo-web-1791722868062-5hmz6",
        text: "Hi! Your package has been dispatched...",
        agentName: "Support Agent"
      })
    });
    ```
  - Appends to `widgetStore` as `direction: "out"`.

---

### Hop 8: Return Trip & Delivery to Shopify Storefront
- **Widget Polling Cycle:**
  - The client script in `snippets/help-widget.liquid` executes `pollServer()` every 3 seconds (`pollMs: 3000`):
    ```javascript
    const r = await fetch(
      `${CONFIG.apiBase}/api/widget/messages?storeKey=${STORE_KEY}&visitorId=${visitorId}&since=${encodeURIComponent(lastSeen)}`
    );
    const { messages } = await r.json();
    ```
- **Packet Return Path:**
  1. Sent to `https://loud-matter-fort-highlighted.trycloudflare.com/api/widget/messages`.
  2. Routed through Cloudflare edge -> terminal `cloudflared` -> Next.js on `localhost:3001`.
  3. `route.ts` queries `widgetStore.getMessagesForVisitor()`, returning only messages created after `since`.
  4. Response reaches the storefront browser.
- **Rendering & Deduplication:**
  - Script checks `direction === "out"`.
  - Compares `msg.id` against already rendered messages to prevent duplicate rendering.
  - Appends message bubble with avatar to the customer's chat UI.
  - Updates `lastSeen = msg.createdAt` in `localStorage`.

---

## 📡 API Endpoints Reference & Payloads

### 1. `POST /api/widget/messages`
Customer submits a message from the Shopify widget.
- **URL:** `https://<tunnel-domain>/api/widget/messages`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "storeKey": "brand-store.myshopify.com",
    "visitorId": "73e93a62-921c-4b35-8664-964ba90ef998",
    "text": "Where is my order #1001?",
    "name": "Ahmed",           // Optional
    "email": "ahmed@email.com"  // Optional
  }
  ```
- **Response (HTTP 200):**
  ```json
  {
    "ok": true,
    "id": "msg-1791722868062-ayz0",
    "conversationId": "convo-web-1791722868062-5hmz6"
  }
  ```

---

### 2. `GET /api/widget/messages`
Shopify widget polls for new messages (AI auto-replies or Agent responses).
- **URL:** `https://<tunnel-domain>/api/widget/messages?storeKey=...&visitorId=...&since=...`
- **Method:** `GET`
- **Query Parameters:**
  - `storeKey`: Permanent store domain (e.g. `brand-store.myshopify.com`)
  - `visitorId`: Visitor UUID from `localStorage.hw_vid`
  - `since`: ISO timestamp string or `0` (e.g. `2026-10-11T12:00:00.000Z`)
- **Response (HTTP 200):**
  ```json
  {
    "messages": [
      {
        "id": "msg-1791722868062-ayz0",
        "conversationId": "convo-web-1791722868062-5hmz6",
        "direction": "in",
        "text": "Where is my order #1001?",
        "senderName": "Visitor (90d7)",
        "createdAt": "2026-10-11T12:47:48.062Z"
      },
      {
        "id": "msg-1791722869063-djtc",
        "conversationId": "convo-web-1791722868062-5hmz6",
        "direction": "out",
        "text": "Hello! We found your store session. An omnichannel support agent has received your request and will follow up shortly.",
        "senderName": "OmniCopilot (AI Auto-Reply)",
        "createdAt": "2026-10-11T12:47:49.063Z"
      }
    ]
  }
  ```

---

### 3. `GET /api/widget/inbox-sync`
Called periodically by OmniDesk Agent Inbox to ingest storefront conversations.
- **URL:** `http://localhost:3001/api/widget/inbox-sync`
- **Method:** `GET`
- **Response (HTTP 200):**
  ```json
  {
    "conversations": [
      {
        "id": "convo-web-1791722868062-5hmz6",
        "storeKey": "brand-store.myshopify.com",
        "visitorId": "73e93a62-921c-4b35-8664-964ba90ef998",
        "channel": "web",
        "customerName": "Visitor (90d7)",
        "lastMessageAt": "2026-10-11T12:47:49.063Z",
        "status": "open",
        "createdAt": "2026-10-11T12:47:48.062Z",
        "messages": [ /* Array of messages */ ]
      }
    ]
  }
  ```

---

### 4. `POST /api/widget/inbox-sync`
Support Agent sends a reply to the customer from the Inbox.
- **URL:** `http://localhost:3001/api/widget/inbox-sync`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "conversationId": "convo-web-1791722868062-5hmz6",
    "text": "Your order has been processed and is out for delivery!",
    "agentName": "Alex Mercer"
  }
  ```
- **Response (HTTP 200):**
  ```json
  {
    "ok": true,
    "message": {
      "id": "msg-1791722950112-9kza",
      "conversationId": "convo-web-1791722868062-5hmz6",
      "direction": "out",
      "text": "Your order has been processed and is out for delivery!",
      "senderName": "Alex Mercer",
      "createdAt": "2026-10-11T12:49:10.112Z"
    }
  }
  ```

---

## 💾 Storage Layer Deep Dive

### Current Mode: In-Memory Singleton (`widgetStore.ts`)
As requested (*"abhi k li hum DB ko skip kr saty hy or direct msg show kro bas DB wala part bad me dekhy gy"*), database setup has been bypassed so the entire messaging pipeline functions immediately with zero database dependencies.

```typescript
// src/lib/widget-store.ts
const globalForWidget = globalThis as unknown as {
  __widgetStore?: WidgetStore;
};

export const widgetStore = globalForWidget.__widgetStore ?? new WidgetStore();
if (process.env.NODE_ENV !== "production") {
  globalForWidget.__widgetStore = widgetStore;
}
```

### Future Database Migration (Prisma Blueprint)
When ready for production database persistence, replace the `widgetStore` calls in `src/app/api/widget/messages/route.ts` and `src/app/api/widget/inbox-sync/route.ts` with Prisma:
```typescript
// Future Prisma equivalent:
const conversation = await prisma.conversation.upsert({
  where: {
    storeKey_visitorId: { storeKey, visitorId },
  },
  create: {
    storeKey,
    visitorId,
    customerName: name || `Visitor (${visitorId.slice(-4)})`,
    channel: "web",
    status: "OPEN",
  },
  update: {
    lastMessageAt: new Date(),
  },
});

await prisma.message.create({
  data: {
    conversationId: conversation.id,
    direction: "IN",
    body: text,
    senderName: name || conversation.customerName,
  },
});
```

---

## 🛒 Shopify Theme Configuration (`help-widget.liquid`)

### Snippet Configuration (`snippets/help-widget.liquid`):
```javascript
const CONFIG = {
  // Update this URL whenever restarting Cloudflare tunnel:
  apiBase: 'https://loud-matter-fort-highlighted.trycloudflare.com',
  pollMs: 3000 // Poll server every 3 seconds for new agent/AI replies
};
```

### Liquid Injection (`layout/theme.liquid`):
Just before the closing `</body>` tag:
```liquid
{% render 'help-widget' %}
```

---

## 🖥 Terminal Commands & Production Runbook

### Terminal 1: Run Next.js Platform
```bash
cd "/Users/ahmedabbasi/Documents/Ahmed Abbasi All Works/Shopiify Management/inbox-frontend"
npm run dev
# Running on http://localhost:3001
```

### Terminal 2: Run Cloudflare Tunnel
```bash
cloudflared tunnel --url http://localhost:3001
```
> [!TIP]
> Copy the output URL ending in `.trycloudflare.com` and ensure it matches `CONFIG.apiBase` in `snippets/help-widget.liquid`.

### Terminal 3: Verification with curl
```bash
# 1. Send test message:
curl -X POST https://loud-matter-fort-highlighted.trycloudflare.com/api/widget/messages \
  -H "Content-Type: application/json" \
  -d '{"storeKey":"test.myshopify.com","visitorId":"v-123","text":"Track my order #555"}'

# 2. Check poll response (AI auto-reply returned):
curl "https://loud-matter-fort-highlighted.trycloudflare.com/api/widget/messages?storeKey=test.myshopify.com&visitorId=v-123&since=0"
```

---

## 📱 Auth Screen Video & Phone Frame Reference

The authentication and landing screen ([`PlatformHero.tsx`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/src/features/auth/components/PlatformHero.tsx)) incorporates the polished smartphone chassis:
1. **Real Video Playback:** Plays [`public/videos/preview.mp4`](file:///Users/ahmedabbasi/Documents/Ahmed%20Abbasi%20All%20Works/Shopiify%20Management/inbox-frontend/public/videos/preview.mp4) in continuous loop without sound (`autoPlay`, `loop`, `muted`, `playsInline`).
2. **Zero Overlays:** Dynamic Island, status bar, and bottom cards removed for 100% unobstructed video presentation.
3. **Razor-Thin 2px Border:** Outer frame styled with `p-[2px] bg-gradient-to-b from-white/30 via-zinc-700/60 to-white/20 border border-white/25 ring-1 ring-black/90 rounded-[44px]`.
4. **Dock-Safe Height Clamp:** Uses `max-h-[calc(100vh-220px)] aspect-[9/16]` with `h-[min(440px,calc(100vh-230px))]` so the phone never clips the macOS dock or browser bookmarks bar.
