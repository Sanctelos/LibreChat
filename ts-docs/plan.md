# Loom — Technical Plan

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        LOOM ARCHITECTURE                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────┐  ┌──────────────────────────┐  ┌───────────────┐  │
│  │  Left Side   │  │       Main Pane           │  │  Right Pane   │  │
│  │  Navigation  │  │   (Tabbed Chat Area)      │  │  (Observer    │  │
│  │             │  │                            │  │   Agent)      │  │
│  │  • Chats    │  │  ┌─Tab─┬─Tab─┬─Tab─┐      │  │              │  │
│  │  • Markdown │  │  │    │    │    │      │  │  • Summary    │  │
│  │    Files    │  │  ├────────────────┤      │  │    View       │  │
│  │  • Search   │  │  │ Linear Chat    │      │  │  • Graph      │  │
│  │  • Templates│  │  │  ┌─Response──┐ │      │  │    View       │  │
│  │             │  │  │  │  [+]branch│ │      │  │  • Manual     │  │
│  │             │  │  │  └───────────┘ │      │  │    Edit       │  │
│  │             │  │  │    └─Sub-thread│      │  │              │  │
│  │             │  │  │  Comment ──────│──────│──│→ Sidebar     │  │
│  │             │  │  │  Sidebar       │      │  │              │  │
│  │             │  │  └────────────────┘      │  │              │  │
│  └─────────────┘  └──────────────────────────┘  └───────────────┘  │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                     EXPRESS.JS API SERVER                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ Chat API │  │ Observer │  │ Comments │  │ Template/DataSrc  │  │
│  │ (LibreChat│  │ Agent API│  │ API      │  │ API               │  │
│  │  core)   │  │ (new)    │  │ (new)    │  │ (new)             │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬──────────────┘  │
│       │              │              │              │                 │
├───────┴──────────────┴──────────────┴──────────────┴─────────────────┤
│                        LLM PROVIDER LAYER                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────┐ ┌──────────────┐ │
│  │ Anthropic│ │ OpenAI   │ │ Google   │ │ xAI  │ │ OpenRouter   │ │
│  │ (Claude) │ │ (GPT)    │ │ (Gemini) │ │(Grok)│ │ (DeepSeek+)  │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────┘ └──────────────┘ │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                        DATA LAYER                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │   MongoDB     │  │ Meilisearch  │  │ File Storage (local/S3)  │  │
│  │  • Chats      │  │  • Search    │  │  • Markdown files        │  │
│  │  • Users      │  │    index     │  │  • Uploads               │  │
│  │  • Threads    │  │              │  │  • Observer snapshots     │  │
│  │  • Comments   │  │              │  │                          │  │
│  │  • Templates  │  │              │  │                          │  │
│  │  • Observer   │  │              │  │                          │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## 2. Technology Stack

### Inherited from LibreChat (DO NOT CHANGE)
| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend Framework | React 18 | with Vite bundler |
| State Management | Recoil | LibreChat convention — do NOT switch to Redux/Zustand |
| Server State | React Query (TanStack Query) | Caching, mutations, SSE |
| CSS | Tailwind CSS + shadcn/ui | Custom properties for theming |
| Forms | React Hook Form | Validation and submission |
| Backend | Express.js | Node.js runtime |
| Database | MongoDB + Mongoose | Document store, flexible schema |
| Search | Meilisearch | Full-text search on conversations |
| Auth | Passport.js | JWT + session-based |
| Streaming | Server-Sent Events (SSE) | Real-time LLM responses |
| File Storage | Local / S3 / Firebase | Configurable |
| Config | `.env` + `librechat.yaml` | Hierarchical config system |

### New Dependencies (to add)
| Need | Library | Justification |
|------|---------|---------------|
| Markdown editing | `@uiw/react-md-editor` or `milkdown` | Rich markdown WYSIWYG for Observer pane |
| Knowledge graph rendering | `react-force-graph-2d` | Lightweight, canvas-based node graph |
| Text selection/highlighting | `rangy` or native Selection API | For comment anchoring |
| YAML parsing | `js-yaml` | Parse/serialize atomic idea metadata |
| Tab management | Custom (React) | No good lib — build with Recoil state |

## 3. Data Models

### 3a. New Collections (extends LibreChat's existing MongoDB)

**`threads` collection** — Inline sub-threads branching from messages
```javascript
{
  _id: ObjectId,
  conversationId: ObjectId,      // parent conversation
  parentMessageId: String,       // message this branches from
  messages: [{                   // sub-thread messages
    messageId: String,
    role: 'user' | 'assistant',
    content: String,
    model: String,
    timestamp: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

**`comments` collection** — Inline annotations on LLM responses
```javascript
{
  _id: ObjectId,
  conversationId: ObjectId,
  messageId: String,             // which message the comment is on
  userId: ObjectId,
  highlightedText: String,       // the exact text highlighted
  highlightRange: {              // character offsets for anchoring
    start: Number,
    end: Number
  },
  thread: [{                     // comment + LLM replies
    role: 'user' | 'assistant',
    content: String,
    model: String,               // null for user comments
    timestamp: Date
  }],
  resolved: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**`observerSessions` collection** — Observer Agent state per tab/conversation
```javascript
{
  _id: ObjectId,
  conversationId: ObjectId,
  userId: ObjectId,
  model: String,                 // which LLM runs the Observer
  endpoint: String,              // Anthropic, OpenAI, etc.
  systemPrompt: String,          // Observer instructions
  summaryMarkdown: String,       // current hierarchical summary
  atomicIdeas: [{                // parsed YAML structure
    id: String,                  // e.g., "qc-001"
    title: String,
    description: String,
    dependsOn: [String],         // references to other idea IDs
    confidence: 'high' | 'medium' | 'low',
    sourceMessageId: String,     // which chat message spawned this
    tags: [String]
  }],
  graphData: {                   // pre-computed for graph view
    nodes: [{ id: String, label: String, group: String }],
    edges: [{ source: String, target: String, label: String }]
  },
  isActive: Boolean,
  lastProcessedMessageId: String,
  createdAt: Date,
  updatedAt: Date
}
```

**`templates` collection** — Saved tab templates with configs
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  name: String,
  description: String,
  systemPrompt: String,
  model: String,
  endpoint: String,
  parameters: {                  // LLM params
    temperature: Number,
    topP: Number,
    maxTokens: Number,
    frequencyPenalty: Number,
    presencePenalty: Number
  },
  observerConfig: {              // Observer Agent settings for this template
    enabled: Boolean,
    model: String,
    endpoint: String,
    systemPrompt: String
  },
  dataSources: [{                // wired-in external data
    type: 'rest_api' | 'web_scrape' | 'local_file',
    name: String,
    config: {
      // REST API
      url: String,
      method: String,
      headers: Object,
      body: Object,
      // Web scrape
      targetUrl: String,
      selector: String,
      // Local file
      filePath: String,
      fileType: String
    }
  }],
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**`markdownFiles` collection** — User-created markdown documents
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  title: String,
  content: String,               // raw markdown
  parentFolder: String | null,   // for folder hierarchy
  linkedConversations: [ObjectId],
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### 3b. Modifications to Existing LibreChat Collections

**`conversations` — Add fields:**
```javascript
{
  // ... existing LibreChat fields ...
  tabId: String,                 // which tab this conversation belongs to
  templateId: ObjectId | null,   // if created from a template
  observerSessionId: ObjectId | null,
  hasThreads: Boolean,           // quick flag for UI
  hasComments: Boolean           // quick flag for UI
}
```

## 4. API Contracts

### 4a. Observer Agent APIs

```
POST /api/observer/start
  Body: { conversationId, model, endpoint, systemPrompt? }
  Response: { observerSessionId, status: 'active' }
  
POST /api/observer/process
  Body: { observerSessionId, newMessages: [{ messageId, role, content }] }
  Response: { summaryMarkdown, atomicIdeas: [], graphData: {} }
  Note: Called after each main-chat message. Streams the Observer's analysis.

GET /api/observer/:conversationId
  Response: { observerSession } — full current state

PUT /api/observer/:sessionId
  Body: { summaryMarkdown } — manual edits by user
  Response: { updated: true }

PUT /api/observer/:sessionId/config  
  Body: { model?, endpoint?, systemPrompt? }
  Response: { updated: true }

DELETE /api/observer/:sessionId
  Response: { deleted: true }
```

### 4b. Inline Thread APIs

```
POST /api/threads
  Body: { conversationId, parentMessageId, initialMessage }
  Response: { thread } — the created thread with first response

POST /api/threads/:threadId/messages
  Body: { content, model?, endpoint? }
  Response: SSE stream of assistant response

GET /api/threads/conversation/:conversationId
  Response: { threads: [] } — all threads for a conversation

DELETE /api/threads/:threadId
  Response: { deleted: true }
```

### 4c. Comment APIs

```
POST /api/comments
  Body: { conversationId, messageId, highlightedText, highlightRange, content }
  Response: { comment } — with initial LLM reply in thread

POST /api/comments/:commentId/reply
  Body: { content }
  Response: { comment } — updated with new reply + LLM response

GET /api/comments/message/:messageId
  Response: { comments: [] } — all comments on a message

PUT /api/comments/:commentId/resolve
  Response: { resolved: true }

DELETE /api/comments/:commentId
  Response: { deleted: true }
```

### 4d. Template APIs

```
POST /api/templates
  Body: { name, description, systemPrompt, model, endpoint, parameters, observerConfig, dataSources }
  Response: { template }

GET /api/templates
  Response: { templates: [] } — user's templates

GET /api/templates/:templateId
  Response: { template }

PUT /api/templates/:templateId
  Body: { ...partial updates }
  Response: { template }

DELETE /api/templates/:templateId
  Response: { deleted: true }

POST /api/templates/:templateId/instantiate
  Response: { conversationId, tabId } — creates a new tab from template
```

### 4e. Markdown File APIs

```
POST /api/markdown-files
  Body: { title, content, parentFolder? }
  Response: { file }

GET /api/markdown-files
  Response: { files: [] } — user's markdown files

GET /api/markdown-files/:fileId
  Response: { file }

PUT /api/markdown-files/:fileId
  Body: { title?, content?, parentFolder? }
  Response: { file }

DELETE /api/markdown-files/:fileId
  Response: { deleted: true }
```

### 4f. Data Source Execution API

```
POST /api/datasources/execute
  Body: { 
    type: 'rest_api' | 'web_scrape' | 'local_file',
    config: { ... }
  }
  Response: { data, contentType, truncated }
  Note: Server-side execution to avoid CORS. Results injected into chat context.
```

## 5. Phased Implementation Plan

### Phase 0: 48-Hour MVP (Hours 0-48)
**Goal:** LibreChat running locally with all providers, basic right-pane markdown editor.

| Hour | Task | Details |
|------|------|---------|
| 0-2 | Fork & run LibreChat | Docker setup on macOS, verify it boots |
| 2-4 | Configure all providers | .env + librechat.yaml for Anthropic, OpenAI, Google, xAI, OpenRouter |
| 4-6 | Verify all models work | Send test messages to each provider |
| 6-12 | Right pane: markdown editor | Replace Artifacts panel content with markdown editor component |
| 12-16 | Right pane: persistence | Save/load markdown per conversation to MongoDB |
| 16-20 | Parameter tuning verification | Ensure LibreChat's existing parameter UI works for all endpoints |
| 20-24 | Sidebar: markdown files | Add "Files" section to left sidebar, CRUD for markdown docs |
| 24-30 | Polish & fix | Bug fixes, UI tweaks, test all flows |
| 30-36 | Observer Agent v0 | Basic: on user command, send chat history to selected LLM, render summary in right pane |
| 36-42 | Observer Agent auto-mode | After each message, auto-trigger Observer if enabled |
| 42-48 | Buffer & testing | End-to-end testing, restart Docker, verify persistence |

### Phase 1: Alpha (Weeks 1-2)
- Chrome-style tab system
- Inline thread branching (+ button → nested sub-threads)
- Observer Agent: YAML atomic idea extraction
- Observer Agent: own LLM selector in right pane header

### Phase 2: Beta (Weeks 3-6)
- Comment system (highlight → annotate → LLM reply sidebar)
- Observer Agent: knowledge graph toggle view
- Template tabs with saved configurations
- Data source wiring (REST API, web scrape, local files)

### Phase 3: SaaS Prep (Weeks 7-12)
- Multi-tenant auth, user management, subscription billing (Stripe)
- Deploy to VPS (Docker Compose on a Linux server)
- Usage tracking, rate limiting, BYOK key management
- React Native mobile app (read-only first, then full-featured)

## 6. Key Technical Decisions

### Decision 1: Fork LibreChat vs. Plugin
**Decision:** Fork. Reason: The tab system, Observer Agent, and inline branching require deep changes to LibreChat's core React components (Chat, Messages, Sidebar). A plugin can't do this.

**Mitigation:** Keep LibreChat's git history as a remote so we can cherry-pick upstream bug fixes.

### Decision 2: Observer Agent Architecture
**Decision:** The Observer runs server-side. When a new message arrives in the main chat, the backend sends the accumulated chat history (or a rolling window) to the Observer's chosen LLM with the Observer system prompt. The response is parsed for markdown + YAML and stored.

**Why server-side:** Avoids duplicate API calls from the client. Enables the Observer to work even if the user closes the tab (for long-running analysis). Centralizes token usage tracking.

### Decision 3: Inline Threads as Separate Collection
**Decision:** Sub-threads are stored in their own `threads` collection, not embedded in the conversation's message tree. Reason: LibreChat's message tree (parent-child via `parentMessageId`) is already complex. Adding nested sub-threads to it would break existing forking logic. Separate collection = additive, not destructive.

### Decision 4: Comment System as Overlay
**Decision:** Comments are a rendering overlay, not modifications to message content. The `comments` collection stores highlight ranges. The frontend renders comment markers by overlaying them on the rendered message markdown. This means comments don't break if a message is re-rendered.

### Decision 5: Tab State in Recoil, Not MongoDB
**Decision:** Tab state (which tabs are open, which is active) lives in Recoil on the client. Only the conversation-to-tab mapping is persisted in MongoDB. Reason: Tabs are a UI concept. If you close the browser and reopen, you get a fresh tab bar with your most recent conversation — not 47 tabs from yesterday. (Can add tab persistence later if users want it.)
