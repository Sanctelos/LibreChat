# Phase 0: 48-Hour MVP — Task Breakdown

> Feed these tasks to Claude Code ONE AT A TIME, in order.
> Wait for each to complete and verify before moving to the next.
> Each task is designed to be independently testable.

---

## Task 0.1: Fork, Clone, and Boot LibreChat

**Goal:** Get LibreChat running on your Mac via Docker with zero modifications.

**Dependencies:** None (first task)

**Instructions for Claude Code:**
```
I need to set up LibreChat locally on macOS using Docker. Please:

1. I've already cloned the LibreChat repo to a folder called "thoughtsubstrate". Navigate to it.
2. Copy .env.example to .env
3. Set these values in .env:
   - MONGO_URI=mongodb://mongodb:27017/thoughtsubstrate
   - Generate random values for CREDS_KEY (32 chars), CREDS_IV (16 chars), JWT_SECRET, JWT_REFRESH_SECRET
   - ALLOW_REGISTRATION=true
   - ENDPOINTS=openAI,anthropic,google,custom
4. Run `docker compose up -d`
5. Wait for all services to be healthy
6. Verify by checking `docker compose ps`

Do NOT modify any source code. Just get it running.
```

**Verify:** Open `http://localhost:3080` in browser. Create an account. See the chat interface.

---

## Task 0.2: Configure All LLM Providers

**Goal:** All 5 providers working — Anthropic, OpenAI, Google, xAI, OpenRouter.

**Dependencies:** Task 0.1

**Instructions for Claude Code:**
```
I have LibreChat running via Docker. I need to configure all my LLM providers.

1. Edit the .env file to add these API keys (I'll provide the actual values):
   - OPENAI_API_KEY=<my key>
   - ANTHROPIC_API_KEY=<my key>
   - GOOGLE_KEY=<my key>
   
2. Create a librechat.yaml file at the project root with this content:

version: 1.2.8
cache: true

interface:
  sidePanel: true
  parameters: true
  presets: true

endpoints:
  custom:
    - name: "xAI"
      apiKey: "${XAI_API_KEY}"
      baseURL: "https://api.x.ai/v1"
      models:
        default: ["grok-2-latest"]
        fetch: true
      titleConvo: true
      titleModel: "grok-2-latest"
      modelDisplayLabel: "xAI"
    
    - name: "OpenRouter"
      apiKey: "${OPENROUTER_KEY}"
      baseURL: "https://openrouter.ai/api/v1"
      models:
        default: ["deepseek/deepseek-chat"]
        fetch: true
      titleConvo: true
      titleModel: "deepseek/deepseek-chat"
      dropParams: ["stop"]
      modelDisplayLabel: "OpenRouter"

3. Add to .env:
   - XAI_API_KEY=<my key>
   - OPENROUTER_KEY=<my key>

4. Make sure librechat.yaml is mounted in the Docker container. Check docker-compose.yml 
   to see if it already mounts it. If not, create a docker-compose.override.yml that adds:
   volumes:
     - ./librechat.yaml:/app/librechat.yaml

5. Restart: docker compose down && docker compose up -d

Do NOT modify any source code files. Only .env, librechat.yaml, and docker-compose.override.yml.
```

**Verify:** In the UI, switch between OpenAI, Anthropic, Google, xAI, and OpenRouter. Send a test message to each. All should respond.

---

## Task 0.3: Switch to Local Dev Mode

**Goal:** Run backend + frontend locally (outside Docker) so we can modify code. Keep MongoDB and Meilisearch in Docker.

**Dependencies:** Task 0.2

**Instructions for Claude Code:**
```
I need to switch from full-Docker to local development mode so I can edit code in Cursor.

1. Stop the full Docker setup: docker compose down
2. Create a docker-compose.override.yml that ONLY runs MongoDB and Meilisearch (not the api service):
   - mongodb on port 27017
   - meilisearch on port 7700
3. Start just the databases: docker compose up -d mongodb meilisearch
4. Update .env: MONGO_URI=mongodb://localhost:27017/thoughtsubstrate
5. Install Node dependencies: npm ci
6. Start the backend: npm run backend:dev (in one terminal)
7. Start the frontend: npm run frontend:dev (in another terminal)
8. Verify both start without errors

The frontend dev server should be at http://localhost:3090
The backend should be at http://localhost:3080
```

**Verify:** Open `http://localhost:3090`. All providers still work. Hot-reload works (edit a file, see changes).

---

## Task 0.4: Right Pane — Basic Markdown Editor

**Goal:** Replace the Artifacts panel content area with a markdown editor that saves per conversation.

**Dependencies:** Task 0.3

**Files to create/modify:**
- `client/src/components/RightPane/MarkdownEditorPane.tsx` (NEW)
- `client/src/components/RightPane/RightPane.tsx` (NEW)
- `client/src/components/RightPane/RightPaneHeader.tsx` (NEW)
- `api/models/schema/observerSessionSchema.js` (NEW — using just the markdown field for now)

**Instructions for Claude Code:**
```
I'm building a custom right-side panel for LibreChat. Currently, LibreChat has an Artifacts 
panel and an Agent Builder in the side panel. I want to ADD a markdown editor option to 
the right pane that saves its content per conversation.

READ the existing code first:
1. Look at how LibreChat's existing side panel works: 
   client/src/components/SidePanel/ directory
2. Look at how conversation state is managed:
   client/src/store/ directory (Recoil atoms)
3. Look at how LibreChat makes API calls:
   client/src/data-provider/ directory

Then implement:

1. Create a new React component at client/src/components/RightPane/MarkdownEditorPane.tsx
   - Uses @uiw/react-md-editor for markdown editing (install it: npm install @uiw/react-md-editor)
   - Takes conversationId as a prop
   - Auto-saves content with a 2-second debounce
   - Shows "Saved" / "Saving..." indicator

2. Create a minimal API endpoint to persist markdown content:
   - POST /api/observer/save — saves markdown content for a conversationId
   - GET /api/observer/:conversationId — retrieves saved markdown
   - Create a Mongoose model at api/models/ObserverSession.js with fields:
     conversationId (String, indexed), user (ObjectId, ref User), summaryMarkdown (String)
   - Use requireJwtAuth middleware (import from LibreChat's existing auth)

3. Add the markdown editor to LibreChat's existing side panel:
   - Find where the side panel renders (likely SidePanel.tsx or similar)
   - Add a toggle button: "Notes" that switches to the markdown editor
   - The existing Artifacts/Agent Builder should still be accessible

Follow LibreChat's coding conventions:
- Use Recoil for client state (not Redux/Zustand)
- Use React Query for server state
- Use Tailwind CSS for styling
- Support dark mode
```

**Verify:** Open a conversation. See a "Notes" option in the right panel. Type markdown. Refresh the page. Content persists.

---

## Task 0.5: Right Pane — Persistence and Polish

**Goal:** Ensure the markdown editor properly saves/loads per conversation, handles edge cases.

**Dependencies:** Task 0.4

**Instructions for Claude Code:**
```
The markdown editor in the right pane needs polishing:

1. When switching conversations (clicking different chats in the sidebar), 
   the right pane should load that conversation's saved markdown.
   - This means the component needs to react to conversationId changes
   - Use React Query to fetch/cache per conversationId

2. For new conversations (no saved content yet), show placeholder text:
   "# Notes\n\nStart typing to take notes alongside your conversation..."

3. The pane should be resizable by dragging its left border:
   - Create a RightPaneResizer component
   - Store width in Recoil (rightPaneWidthAtom)
   - Min width: 300px, max width: 600px

4. Add a collapse/expand button in the right pane header
   - When collapsed, only a thin strip with an expand arrow shows
   - Store collapsed state in Recoil

5. The editor should support both edit and preview modes:
   - Toggle button in the header: ✏️ Edit | 👁️ Preview

Test: Switch between 3 different conversations. Each should have its own notes.
Test: Resize the pane. Refresh. Width should persist.
Test: Collapse and expand. Should animate smoothly.
```

**Verify:** All tests above pass. No console errors.

---

## Task 0.6: Observer Agent v0 — Manual Trigger

**Goal:** Add a button that sends the current chat history to a selected LLM and renders the summary in the right pane.

**Dependencies:** Task 0.5

**Files to create/modify:**
- `api/services/observerService.js` (NEW)
- `api/routes/observer.js` (EXTEND)
- `client/src/components/RightPane/ObserverPane.tsx` (NEW)
- `client/src/components/RightPane/ObserverHeader.tsx` (NEW)

**Instructions for Claude Code:**
```
I want to add an "Observer Agent" that can summarize my current conversation on demand.

READ FIRST:
1. How LibreChat calls LLM providers: look at api/server/services/ and api/app/clients/
2. How LibreChat's message history is stored and retrieved

IMPLEMENT:

1. Backend — Observer Service (api/services/observerService.js):
   - Function: processConversation(conversationId, userId, model, endpoint, systemPrompt)
   - Retrieves last 50 messages of the conversation from MongoDB
   - Constructs a prompt: [systemPrompt] + "Here is the conversation so far:" + [messages]
   - Calls the LLM using LibreChat's existing client abstraction
     (look at how api/app/clients/ works — OpenAIClient, AnthropicClient, etc.)
   - Returns the LLM's summary response
   - Saves it to the ObserverSession document

2. Backend — API Route (api/routes/observer.js):
   - POST /api/observer/process
     Body: { conversationId, model, endpoint }
     Uses the default Observer system prompt (hardcoded for now)
     Returns: { summaryMarkdown }
   - Auth: requireJwtAuth

3. Frontend — Observer Pane (client/src/components/RightPane/ObserverPane.tsx):
   - Shows a "🔄 Summarize" button at the top
   - Model selector dropdown (reuse LibreChat's existing model selector component if possible)
   - When clicked, calls POST /api/observer/process
   - Shows loading spinner while processing
   - Renders the returned markdown summary below
   
4. Toggle between "Notes" (manual markdown) and "Observer" (AI summary) in the right pane header

Use LibreChat's existing LLM client infrastructure. Do NOT create new HTTP clients 
for OpenAI/Anthropic/etc. Reuse what LibreChat already has.

Default Observer system prompt:
"You are an Observer Agent. Analyze the following conversation and produce a hierarchical 
markdown summary. Use nested headings (##, ###, ####) to reflect topic structure. 
Be concise but comprehensive. Return ONLY the markdown summary."
```

**Verify:** Open a conversation with several messages. Click "Summarize." The Observer LLM produces a hierarchical summary in the right pane.

---

## Task 0.7: Observer Agent v1 — Auto-Trigger After Each Message

**Goal:** The Observer automatically processes after each new message exchange, without the user clicking anything.

**Dependencies:** Task 0.6

**Instructions for Claude Code:**
```
Extend the Observer Agent to run automatically after each user↔assistant exchange.

1. Add an "Auto" toggle next to the "Summarize" button in the Observer pane header:
   - When Auto is ON: Observer processes after every assistant response completes
   - When Auto is OFF: Manual "Summarize" button only
   - Store toggle state in Recoil (per conversation)

2. Detect when an assistant response completes:
   - LibreChat uses SSE (Server-Sent Events) for streaming responses
   - Find where the stream completion is handled on the frontend
   - After the stream ends, if Observer Auto is ON, trigger the Observer API call
   - Important: DEBOUNCE — if the user sends multiple messages quickly, 
     only trigger Observer once after the last response completes (2 second debounce)

3. Incremental updates:
   - Send the Observer the PREVIOUS summary along with only the NEW messages
     (messages since lastProcessedMessageId)
   - This way the Observer refines the summary rather than regenerating from scratch
   - Update lastProcessedMessageId after each processing

4. Show a subtle status indicator:
   - "👁️ Watching" when Auto is on and idle
   - "⏳ Processing..." when the Observer is running
   - "✅ Updated" briefly after processing completes (then back to Watching)

Performance: The Observer call should NOT block the main chat. It runs in the background.
If the user sends a new message while the Observer is still processing, 
queue the new processing and cancel/ignore the in-flight one.
```

**Verify:** Enable Auto mode. Have a 5-message conversation. The Observer summary updates after each exchange. Main chat is not slowed down.

---

## Task 0.8: Final MVP Polish and Testing

**Goal:** End-to-end testing, bug fixes, ensure everything works after Docker restart.

**Dependencies:** Tasks 0.1–0.7

**Instructions for Claude Code:**
```
Final polish for the 48-hour MVP. Go through this checklist:

1. PROVIDER TEST: Send a message to each provider and verify response:
   - OpenAI (GPT-4o)
   - Anthropic (Claude Sonnet)
   - Google (Gemini)
   - xAI (Grok)
   - OpenRouter (DeepSeek)

2. PARAMETER TEST: For each provider:
   - Open parameter panel
   - Adjust temperature
   - Send a message
   - Verify the response feels different (more/less creative)

3. RIGHT PANE TEST:
   - Switch to Notes mode, type something, switch conversations, switch back — content persists
   - Switch to Observer mode, click Summarize — summary appears
   - Enable Auto mode, send 3 messages — summary auto-updates

4. PERSISTENCE TEST:
   - Stop the backend (Ctrl+C)
   - Restart with npm run backend:dev
   - Open the app — all conversations, notes, and observer summaries should still be there

5. DOCKER RESTART TEST:
   - docker compose down (databases)
   - docker compose up -d mongodb meilisearch
   - Start backend and frontend
   - Everything should work

6. Fix any bugs found during testing.

7. Add a LOOM_README.md at the project root explaining:
   - What Loom is (one paragraph)
   - How to start it (the commands)
   - Current features (MVP list)
   - What's coming next (Phase 1 features)
```

**Verify:** All 5 tests pass. README exists and is accurate.

---

## Task Dependency Graph (Phase 0)

```
0.1 Fork & Boot
  └─→ 0.2 Configure Providers
        └─→ 0.3 Local Dev Mode
              └─→ 0.4 Markdown Editor
                    └─→ 0.5 Editor Polish
                          └─→ 0.6 Observer v0 (Manual)
                                └─→ 0.7 Observer v1 (Auto)
                                      └─→ 0.8 Final Polish
```

Total estimated time: 36-48 hours of focused work with Claude Code.
