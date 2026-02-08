# Phase 2: Beta — Task Breakdown (Weeks 3-6 after MVP)

---

## Task 2.1: Comment System — Data Model & API

**Dependencies:** Phase 1 complete

**Files to create:**
- `api/models/Comment.js`
- `api/routes/comments.js`
- `api/services/commentService.js`

**Instructions for Claude Code:**
```
Create the backend for the collaborative comment system. Users highlight text in
LLM responses, add comments, and the LLM replies in a comment thread.

1. Mongoose Model (api/models/Comment.js):
   - Schema as per database-schema.md
   - Index on { conversationId: 1, messageId: 1 }

2. Comment Service (api/services/commentService.js):
   - createComment(conversationId, messageId, userId, highlightedText, highlightRange, content, model, endpoint):
     * Creates Comment document with user's initial comment
     * Calls LLM with context: the full message, the highlighted portion, and the user's comment
     * System prompt: "The user has highlighted the following text from your response and 
       left a comment. Reply directly to their comment about the highlighted text. Be concise."
     * Appends LLM reply to the comment thread
     * Returns the comment
   
   - replyToComment(commentId, userId, content, model, endpoint):
     * Adds user reply to thread
     * Calls LLM with full comment thread context
     * Appends LLM reply
     * Returns updated comment

3. API Routes:
   - POST /api/comments — create comment (triggers LLM reply)
   - POST /api/comments/:commentId/reply — user replies (triggers LLM reply)
   - GET /api/comments/message/:messageId — all comments on a message
   - GET /api/comments/conversation/:conversationId — all comments in conversation
   - PUT /api/comments/:commentId/resolve — mark resolved
   - DELETE /api/comments/:commentId
```

**Verify:** Create a comment via API. LLM auto-replies. Reply to it. Get comments by message.

---

## Task 2.2: Comment System — Text Selection & Highlighting

**Dependencies:** Task 2.1

**Files to create:**
- `client/src/components/Comments/SelectionPopover.tsx`
- `client/src/components/Comments/CommentHighlight.tsx`
- `client/src/hooks/useTextSelection.ts`

**Instructions for Claude Code:**
```
Implement text selection and highlighting on assistant messages.

1. useTextSelection hook:
   - Detects when user selects text within an assistant message
   - Returns: { selectedText, range, messageId, isSelecting }
   - Uses the native browser Selection API
   - Only activates within assistant message content areas

2. SelectionPopover component:
   - When text is selected, a small floating toolbar appears near the selection
   - Shows an "💬 Add Comment" button
   - Positioned above the selection (like Medium's toolbar)
   - Disappears when selection is cleared

3. CommentHighlight component:
   - For saved comments, renders a yellow/orange background on the highlighted text
   - Uses character offsets (highlightRange.start, highlightRange.end) to position
   - Challenge: the message content is rendered markdown. You need to map character
     offsets from the raw text to positions in the rendered HTML.
   - Approach: Render the message normally, then overlay highlight spans using 
     a post-render pass with DOM manipulation or a custom markdown renderer plugin
   - Multiple highlights on the same message should not overlap visually
     (if they do overlap in text, nest the highlights)

4. Visual: highlighted text gets a subtle background color (amber-200/30 in dark mode)
   with a small comment icon in the right margin

Make sure text selection for copy-paste still works normally when the user 
doesn't click "Add Comment."
```

**Verify:** Select text in an LLM response → popover appears. Click "Add Comment" → comment flow starts. Existing comments show as highlights.

---

## Task 2.3: Comment System — Comment Sidebar

**Dependencies:** Task 2.2

**Files to create:**
- `client/src/components/Comments/CommentSidebar.tsx`
- `client/src/components/Comments/CommentThread.tsx`
- `client/src/components/Comments/CommentEntry.tsx`
- `client/src/state/comments.ts`

**Instructions for Claude Code:**
```
Build the Google Docs-style comment sidebar.

1. CommentSidebar component:
   - Appears as a narrow panel on the RIGHT SIDE of the main chat pane
     (between the chat and the Observer right pane)
   - OR as an overlay that slides in from the right when a comment is active
   - Shows comment threads anchored to their position in the message

2. CommentThread component:
   - Shows the highlighted text (as a blockquote at the top)
   - Lists all entries in the thread (user comments + LLM replies)
   - Input box at the bottom for user replies
   - "Resolve" button to collapse/hide the thread
   - Timestamp on each entry

3. CommentEntry component:
   - User entries: right-aligned, user avatar/name
   - LLM entries: left-aligned, model icon
   - Content rendered as markdown

4. Anchoring:
   - Comment sidebar threads should align vertically with their highlighted
     text in the message (like Google Docs)
   - When user clicks a highlight in the message, the corresponding comment
     thread in the sidebar scrolls into view and highlights

5. State:
   - activeCommentAtom: which comment is currently being viewed/created
   - commentSidebarOpenAtom: whether the sidebar is visible
   - Clicking a highlight opens the sidebar to that comment
   - Clicking outside closes the sidebar (or it stays open, TBD)

6. Badge counts:
   - Each assistant message with comments shows a small badge: "💬 3"
   - Clicking the badge opens the comment sidebar filtered to that message
```

**Verify:** Full flow: select text → popover → add comment → LLM replies → see in sidebar → reply → LLM replies again → resolve. Multiple comments on same message work.

---

## Task 2.4: Observer Agent — Knowledge Graph Toggle

**Dependencies:** Task 1.5 (YAML extraction complete)

**Files to create:**
- `client/src/components/Observer/GraphView.tsx`

**Instructions for Claude Code:**
```
Add a knowledge graph visualization to the Observer pane.

1. Install react-force-graph-2d: npm install react-force-graph-2d

2. GraphView component:
   - Takes graphData (nodes + edges) from the ObserverSession
   - Renders an interactive 2D force-directed graph
   - Nodes = atomic ideas (labeled with title)
   - Edges = depends_on relationships (labeled with relationship type)
   - Node colors based on confidence: high=green, medium=yellow, low=red
   - Node size based on number of connections

3. Interactions:
   - Click a node → scrolls the main chat to the sourceMessageId
   - Hover a node → tooltip shows full idea description
   - Zoom and pan with mouse/trackpad
   - Double-click a node → highlights it and its connected nodes

4. Toggle:
   - In the ObserverHeader, add view toggle: "📝 Summary" | "🔗 Graph"
   - Switching views is instant (data is already loaded)
   - Both views show the same underlying data, just different representations

5. Auto-update:
   - When the Observer processes new content and graphData changes,
     the graph should animate the addition of new nodes/edges
   - New nodes should appear with a brief "pop in" animation

6. Empty state:
   - If no atomic ideas yet: show "Start a conversation to see your knowledge graph"
   - If ideas exist but no dependencies: show unconnected nodes in a grid layout
```

**Verify:** Have a conversation about a topic with subtopics. Observer extracts ideas. Toggle to graph view — see nodes and edges. Click a node — main chat scrolls. Add more messages — graph updates with animation.

---

## Task 2.5: Template System — Backend & Builder UI

**Dependencies:** Phase 1 complete

**Files to create:**
- `api/models/Template.js`
- `api/routes/templates.js`
- `client/src/components/Templates/TemplateBuilderModal.tsx`
- `client/src/components/Templates/TemplateModelConfig.tsx`
- `client/src/components/Templates/TemplateObserverConfig.tsx`
- `client/src/components/Templates/DataSourceEditor.tsx`
- `client/src/components/Sidebar/TemplateList.tsx`

**Instructions for Claude Code:**
```
Build the template system — saved tab configurations with data source wiring.

BACKEND:
1. Template model (as per database-schema.md)
2. CRUD routes at /api/templates (authenticated, user-scoped)
3. POST /api/templates/:templateId/instantiate:
   - Creates a new conversation pre-configured with the template's settings
   - Sets the system prompt, model, endpoint, parameters
   - If Observer config is enabled, creates an ObserverSession
   - Returns conversationId + tabId

FRONTEND:
4. TemplateBuilderModal:
   - Multi-step modal: Basic Info → Model Config → Observer Config → Data Sources → Save
   - Step 1: Name, description
   - Step 2: Endpoint, model, system prompt, parameters (reuse existing param UI)
   - Step 3: Enable Observer? If yes: model, endpoint, custom prompt
   - Step 4: Data sources (add/remove, configure each)
   - Save button creates/updates the template

5. DataSourceEditor:
   - For REST API: URL, method (GET/POST), headers (key-value pairs), body (JSON editor)
   - For Web Scrape: target URL, CSS selector, frequency
   - For Local File: file upload area
   - "Test" button that calls POST /api/datasources/execute and shows preview

6. TemplateList in sidebar:
   - Add "Templates" as third sidebar tab: Chats | Files | Templates
   - Shows all user's templates
   - Click → instantiates template in new tab
   - ⋯ menu: edit, duplicate, delete

7. Data source execution service (api/services/dataSourceService.js):
   - executeRestApi(config): makes HTTP request, returns response
   - executeWebScrape(config): fetches URL, extracts with cheerio + selector
   - executeLocalFile(config): reads uploaded file, returns content
   - SSRF protection: block private IPs, localhost, internal domains
   - Timeout: 10s for REST, 30s for scrape
   - Install cheerio: npm install cheerio
```

**Verify:** Create a template with system prompt + model + one REST API data source. Instantiate it — new tab opens pre-configured. Data source can be tested and fetched.

---

## Task 2.6: Phase 2 Integration Testing & Polish

**Dependencies:** Tasks 2.1–2.5

**Instructions for Claude Code:**
```
Full integration test of all Phase 2 features combined with Phase 0+1:

1. FULL WORKFLOW TEST:
   - Create a template "Research Assistant" with Claude Sonnet, a research system prompt,
     Observer enabled with GPT-4o-mini
   - Instantiate the template — new tab opens
   - Have a 10-message conversation about a complex topic
   - Observer auto-generates summary with YAML atomic ideas
   - Toggle to knowledge graph — see the idea network
   - Create 2 inline thread branches to explore subtopics
   - Highlight a claim, add a comment — LLM replies in sidebar
   - Switch to Files tab, create a markdown file with conclusions
   - Open the markdown file in right pane, edit it
   - Switch back to Observer — summary is still there

2. PERFORMANCE TEST:
   - Open 5 tabs simultaneously
   - Each has Observer on Auto
   - Send messages in rapid succession across tabs
   - Nothing should crash, no memory leaks, no stale data

3. DATA INTEGRITY TEST:
   - Restart the backend. All data persists:
     Templates, conversations, threads, comments, observer sessions, markdown files

4. FIX all bugs found.

5. Update LOOM_README.md with complete feature list.
```

**Verify:** Full workflow completes without errors. All data persists across restarts.

---

## Phase 2 Dependency Graph

```
Phase 1 Complete
├─→ 2.1 Comment Backend
│     └─→ 2.2 Text Selection + Highlighting
│           └─→ 2.3 Comment Sidebar UI
│
├─→ 2.4 Knowledge Graph View (needs 1.5 YAML)
│
├─→ 2.5 Template System (Backend + UI + Data Sources)
│
└─→ All above → 2.6 Integration Testing
```
