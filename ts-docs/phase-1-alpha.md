# Phase 1: Alpha — Task Breakdown (Weeks 1-2 after MVP)

> Same pattern: feed to Claude Code one at a time. Verify before moving on.

---

## Task 1.1: Tab System — Recoil State & Tab Bar Component

**Goal:** Chrome-style tab bar above the main chat pane.

**Dependencies:** Phase 0 complete

**Files to create:**
- `client/src/state/tabs.ts`
- `client/src/components/Tabs/TabBar.tsx`
- `client/src/components/Tabs/Tab.tsx`
- `client/src/components/Tabs/NewTabButton.tsx`
- `client/src/hooks/useTabs.ts`

**Instructions for Claude Code:**
```
I need a Chrome-style tab system for LibreChat. Each tab represents a separate conversation.

READ FIRST:
1. How LibreChat currently handles conversation switching:
   - Look at the sidebar ConversationItem click handlers
   - Look at how the active conversation state is managed in Recoil
2. How the main chat area renders based on the active conversation

IMPLEMENT:

1. Recoil state (client/src/state/tabs.ts):
   - tabListAtom: array of { id, conversationId, title, isLoading }
   - activeTabIdAtom: string
   - Default: one tab with id 'default'

2. useTabs hook (client/src/hooks/useTabs.ts):
   - createTab(): adds a new tab, makes it active, starts a new conversation
   - closeTab(tabId): removes tab, switches to adjacent tab
   - switchTab(tabId): sets active tab, loads that tab's conversation
   - updateTabTitle(tabId, title): updates tab title (from conversation title)
   - MAX 20 tabs

3. TabBar component:
   - Horizontal bar above the main chat area
   - Each tab shows: title (truncated to ~20 chars), X close button
   - Active tab has highlighted background
   - + button at the end to create new tab
   - Tabs should be horizontally scrollable if they overflow
   - Keyboard shortcuts: Cmd+T (new), Cmd+W (close), Cmd+1-9 (switch)

4. Integration:
   - When user clicks a conversation in the sidebar, it opens IN the active tab
   - When user creates a new chat, it creates a new tab
   - Tab title auto-updates from conversation title
   - Right pane state (Observer/Notes) is independent per tab

Style: Use Tailwind CSS, match LibreChat's dark theme. Tabs should look like Chrome tabs
(rounded top, slight overlap, active tab connects to content area).
```

**Verify:** Can create 5 tabs. Switch between them. Each has its own conversation. Close tabs. Keyboard shortcuts work.

---

## Task 1.2: Tab System — Right Pane Per-Tab Isolation

**Goal:** Each tab has its own independent right pane state.

**Dependencies:** Task 1.1

**Instructions for Claude Code:**
```
Currently the right pane (Observer/Notes) is global. Make it per-tab.

1. Convert rightPaneMode from a single atom to an atomFamily keyed by tabId
2. Convert observerState from a single atom to an atomFamily keyed by tabId
3. Convert rightPaneWidth to per-tab (or keep global — your call on UX)
4. When switching tabs, the right pane should swap to show that tab's content
5. The Observer's auto-trigger should only fire for messages in the ACTIVE tab

Test: Tab 1 has Observer on Auto. Tab 2 has Notes open. Switching between them
swaps the right pane correctly. Observer only processes for the active tab's conversation.
```

**Verify:** Two tabs with different right pane states. Switching tabs swaps the pane correctly.

---

## Task 1.3: Inline Thread Branching — Data Model & API

**Goal:** Backend support for sub-threads.

**Dependencies:** Phase 0 complete

**Files to create:**
- `api/models/Thread.js`
- `api/routes/threads.js`
- `api/services/threadService.js`

**Instructions for Claude Code:**
```
Create the backend for inline thread branching. A "thread" is a sub-conversation
that branches from a specific message in the main chat.

1. Mongoose Model (api/models/Thread.js):
   - Schema as defined in our database-schema.md
   - Index on { conversationId: 1, parentMessageId: 1 }

2. Thread Service (api/services/threadService.js):
   - createThread(conversationId, parentMessageId, userId, initialMessage, model, endpoint):
     * Creates a Thread document
     * Gathers context: all main-chat messages up to and including parentMessageId
     * Sends to LLM: context + user's initial message
     * Uses LibreChat's existing LLM clients (same as Observer)
     * Saves assistant response to thread.messages
     * Returns the thread
   
   - addMessage(threadId, userId, content, model, endpoint):
     * Adds user message to thread.messages
     * Sends thread's full message history (with original context) to LLM
     * Saves assistant response
     * Returns updated thread

3. API Routes (api/routes/threads.js):
   - POST /api/threads — create thread
     Body: { conversationId, parentMessageId, content, model?, endpoint? }
     Response: { thread }
   
   - POST /api/threads/:threadId/messages — add message to thread
     Body: { content, model?, endpoint? }
     Response: SSE stream of assistant response
   
   - GET /api/threads/conversation/:conversationId — get all threads for a conversation
     Response: { threads: [] }
   
   - DELETE /api/threads/:threadId
   
   All routes use requireJwtAuth. All queries scoped by user.

4. Register routes in api/server/routes.js (or wherever LibreChat registers its routes)

Important: Thread LLM calls should use the SAME model as the main conversation by default,
unless the user has specified a different model for the thread.
```

**Verify:** Use curl/Postman to: create a thread on a message, add a message, get threads for a conversation. All CRUD works.

---

## Task 1.4: Inline Thread Branching — Frontend Components

**Goal:** The + button on messages and the nested sub-thread UI.

**Dependencies:** Task 1.3

**Files to create:**
- `client/src/components/Threads/InlineThreads.tsx`
- `client/src/components/Threads/ThreadBlock.tsx`
- `client/src/components/Threads/ThreadMessage.tsx`
- `client/src/components/Threads/ThreadInput.tsx`
- `client/src/components/Threads/ThreadConnector.tsx`
- `client/src/hooks/useThreads.ts`
- `client/src/state/threads.ts`

**Instructions for Claude Code:**
```
Create the frontend for inline thread branching.

READ FIRST:
1. How LibreChat renders messages: look at client/src/components/Messages/
2. How the AssistantMessage component works
3. How LibreChat handles streaming responses (SSE)

IMPLEMENT:

1. BranchButton component:
   - Appears on the RIGHT EDGE of every assistant message, on hover
   - Small circular + button, positioned vertically centered on the right side
   - On click: creates a new thread and expands it inline

2. InlineThreads component:
   - Renders below an assistant message (before the next user message)
   - Shows all threads branching from that message
   - Each thread is a ThreadBlock

3. ThreadBlock component:
   - Visual: indented with a vertical line connector on the left
   - Slightly different background (subtle, e.g., bg-surface-secondary)
   - Contains: ThreadMessages + ThreadInput
   - Collapse/expand toggle at the top
   - Shows thread message count when collapsed

4. ThreadMessage component:
   - Simplified version of the main chat message
   - Shows role (user/assistant) and content (rendered markdown)
   - No branch button on thread messages (no nested threads — only one level deep)

5. ThreadInput component:
   - Mini chat input at the bottom of the thread
   - On submit: calls POST /api/threads/:threadId/messages
   - Shows streaming response

6. State management:
   - useThreads(conversationId) hook: fetches threads via React Query
   - threadExpansionFamily atomFamily: tracks which threads are expanded
   - Auto-expand newly created threads

7. Performance:
   - Only fetch threads for visible messages (or all threads for the conversation, filtered client-side)
   - Threads should not re-render when main chat messages update

Style: Indentation of 24px from the parent message. Vertical connector line in border-border-light.
Subtle background: bg-surface-secondary or similar from LibreChat's theme.
```

**Verify:** Hover over an assistant message → see + button. Click → thread opens inline. Type a message → get a response. Collapse/expand works. Multiple threads on different messages.

---

## Task 1.5: Observer Agent — YAML Atomic Idea Extraction

**Goal:** Observer produces structured YAML metadata for each atomic idea.

**Dependencies:** Tasks 0.7 + 1.2

**Instructions for Claude Code:**
```
Enhance the Observer Agent to extract atomic ideas with YAML metadata.

1. Update the Observer system prompt to explicitly request YAML blocks:
   (use the full prompt from database-schema.md)

2. Create a YAML parser in the Observer service:
   - After receiving the Observer's markdown response, scan for ```yaml code blocks
   - Parse each YAML block using js-yaml (npm install js-yaml)
   - Extract atomic ideas into the atomicIdeas array
   - Build graphData: nodes from ideas, edges from depends_on relationships

3. Store parsed atomic ideas in the ObserverSession document

4. Frontend — AtomicIdeaBlock component:
   - In the SummaryView, render each section of the markdown
   - For sections with YAML metadata, show a collapsible "metadata" chip
   - When expanded, shows: ID, dependencies, confidence, tags
   - Dependencies are clickable — clicking scrolls to the depended-upon idea

5. Frontend — Update the SummaryView to render the enhanced markdown
   with collapsible YAML blocks integrated smoothly

Make sure the YAML parsing is defensive — if the LLM produces malformed YAML,
gracefully fall back to showing raw markdown without crashing.
```

**Verify:** Observer produces summary with YAML blocks. Atomic ideas are parsed and stored. UI shows collapsible metadata. Malformed YAML doesn't crash.

---

## Task 1.6: Observer Agent — Own LLM Selector

**Goal:** Dropdown in the Observer header to pick which LLM model runs the Observer, independent of the main chat.

**Dependencies:** Task 1.5

**Instructions for Claude Code:**
```
Add a model/endpoint selector specifically for the Observer Agent.

1. In the ObserverHeader component, add:
   - Endpoint dropdown (OpenAI, Anthropic, Google, xAI, OpenRouter)
   - Model dropdown (populated based on selected endpoint)
   - Reuse LibreChat's existing endpoint/model selector logic if possible
     (look at how the main ChatHeader's model selector works)

2. Observer model selection is stored per ObserverSession in MongoDB
   - Default: gpt-4o-mini (cheap, fast, good enough for summarization)
   - User can change at any time — next Observer processing uses the new model

3. The Observer model selector should be compact (not as large as the main one)
   - Maybe a single combined dropdown: "GPT-4o-mini (OpenAI) ▾"

4. When the user changes the Observer model, show a brief toast: 
   "Observer now using GPT-4o-mini"
```

**Verify:** Change Observer to Claude Haiku. Send a message. Observer summary is generated by Haiku (check the model field in the API response). Change back to GPT-4o-mini. Works.

---

## Task 1.7: Left Sidebar — Markdown Files Section

**Goal:** "Files" tab in the left sidebar for creating and managing markdown documents.

**Dependencies:** Phase 0 complete

**Files to create:**
- `api/models/MarkdownFile.js`
- `api/routes/markdownFiles.js`
- `client/src/components/Sidebar/SidebarTabs.tsx`
- `client/src/components/Sidebar/MarkdownFileList.tsx`
- `client/src/components/Sidebar/FileItem.tsx`

**Instructions for Claude Code:**
```
Add a "Files" section to LibreChat's left sidebar.

READ FIRST:
1. How the existing sidebar works: client/src/components/Nav/ or client/src/components/SidePanel/
2. How the conversation list renders

IMPLEMENT:

1. Backend:
   - MarkdownFile model (as per database-schema.md)
   - CRUD API routes at /api/markdown-files
   - All routes authenticated, scoped by user

2. Sidebar Tabs:
   - Add tabs at the top of the sidebar: "Chats" | "Files"
   - "Chats" shows the existing conversation list (default)
   - "Files" shows the markdown file list

3. MarkdownFileList:
   - Shows all user's markdown files, sorted by updatedAt
   - "New File" button at the top
   - Each file shows: title, last modified date
   - Click to open in the right pane (switches right pane to file editor mode)
   - Right-click or ⋯ menu: rename, delete

4. Integration with right pane:
   - When a markdown file is clicked in the sidebar, the right pane switches
     to MarkdownEditorPane with that file's content
   - Edits save back to the MarkdownFile document (not the ObserverSession)
   - A "Back to Observer" button in the pane header returns to Observer mode
```

**Verify:** Create a markdown file from the sidebar. Click it — opens in right pane. Edit and save. Close and reopen — content persists. Delete works.

---

## Task 1.8: Phase 1 Integration Testing

**Goal:** Verify all Phase 1 features work together.

**Dependencies:** Tasks 1.1–1.7

**Instructions for Claude Code:**
```
Integration test for all Phase 1 features:

1. TAB TEST:
   - Create 3 tabs, each with a different conversation and different model
   - Switch between them — each preserves its state
   - Close the middle tab — remaining tabs work correctly

2. THREAD TEST:
   - In a conversation, create a branch on message 3
   - Have 2 exchanges in the branch
   - Create another branch on message 5
   - Both threads render correctly, don't interfere

3. OBSERVER + TABS TEST:
   - Tab 1: Observer on Auto with GPT-4o-mini
   - Tab 2: Observer on Auto with Claude Haiku
   - Send messages in Tab 1 — Observer updates with GPT summary
   - Switch to Tab 2, send messages — Observer updates with Claude summary
   - Switch back to Tab 1 — Tab 1's summary is still there

4. OBSERVER + THREADS TEST:
   - Create a thread, have a conversation in it
   - Observer should include the thread content in its summary

5. FILES TEST:
   - Create 3 markdown files
   - Click one — opens in right pane
   - Switch back to Observer — file editor closes, Observer appears
   - Click another file — it opens

6. Fix any bugs found.
```

**Verify:** All 5 test scenarios pass cleanly.

---

## Phase 1 Dependency Graph

```
Phase 0 Complete
├─→ 1.1 Tab System State + UI
│     └─→ 1.2 Tab Per-Tab Isolation
│           └─→ 1.6 Observer Model Selector (needs tab context)
│
├─→ 1.3 Thread Backend
│     └─→ 1.4 Thread Frontend
│
├─→ 1.5 Observer YAML Extraction
│     └─→ 1.6 Observer Model Selector
│
├─→ 1.7 Sidebar Markdown Files
│
└─→ All above → 1.8 Integration Testing
```
