# Loom — Product Requirements Document (PRD)

## Vision Statement

Loom transforms AI chat from disposable Q&A into a structured thinking environment. While every other AI tool gives you a blank text box and a linear thread, Loom gives you a **workspace** — where a secondary AI watches your conversation, maps your ideas, and lets you branch into any rabbit hole without losing your place.

For general consumers who want more than ChatGPT but don't want to learn a developer tool.

---

## User Stories

### Epic 1: Core Chat Experience (48-Hour MVP)

**US-1.1: Multi-Provider Chat**
> As a user, I want to select from Claude, GPT, Grok, Gemini, or any OpenRouter model and start chatting immediately, so that I can use whichever LLM is best for my current task.

Acceptance Criteria:
- All 5 providers appear in model selector dropdown
- Switching models mid-conversation works without losing history
- Streaming responses render in real-time
- Error states (invalid key, rate limit) show clear user-facing messages

**US-1.2: LLM Parameter Tuning**
> As a user, I want GUI sliders/inputs for temperature, top-p, max tokens, frequency penalty, and presence penalty, so I can fine-tune how the LLM responds.

Acceptance Criteria:
- Parameter panel accessible from the model selector area
- Sliders with min/max/step values appropriate per provider
- Parameters persist for the duration of the conversation
- Reset-to-defaults button

**US-1.3: Right-Pane Markdown Editor**
> As a user, I want a markdown editor in the right pane that I can type in freely, so I can take notes alongside my chat.

Acceptance Criteria:
- Markdown editor with live preview (split or toggle)
- Content saves automatically (debounced, per conversation)
- Content persists across browser refreshes
- Can be resized by dragging the pane border
- Can be collapsed/hidden

### Epic 2: Observer Agent (48-Hour MVP v0 + Alpha)

**US-2.1: Observer Agent Setup**
> As a user, I want to select a separate LLM model for the Observer Agent in the right pane header, so it can run independently from my main chat.

Acceptance Criteria:
- Dropdown in right pane header to select Observer model + provider
- Toggle to enable/disable Observer
- Observer has its own system prompt (editable, with a good default)
- Visual indicator showing Observer is "watching" (e.g., pulsing dot)

**US-2.2: Auto-Summarization**
> As a user, I want the Observer to automatically produce a hierarchical markdown summary of my chat after each exchange, so I can see the structure of my conversation at a glance.

Acceptance Criteria:
- After each user→assistant exchange, Observer processes new content
- Produces nested markdown headings reflecting topic hierarchy
- Summary updates incrementally (doesn't regenerate from scratch each time)
- Loading state while Observer processes

**US-2.3: Atomic Idea Tagging**
> As a user, I want each key idea in the Observer's summary to have YAML metadata (ID, dependencies, confidence), so I can trace how ideas connect.

Acceptance Criteria:
- Each atomic idea block includes collapsible YAML front matter
- YAML fields: `id`, `title`, `depends_on`, `confidence`, `source_message`, `tags`
- IDs are auto-generated, human-readable (e.g., `quantum-decoherence-001`)
- Dependencies reference other idea IDs
- User can manually edit YAML

**US-2.4: Knowledge Graph View**
> As a user, I want to toggle the Observer pane between "Summary" (linear markdown) and "Graph" (node-edge visualization), so I can see my ideas as a network.

Acceptance Criteria:
- Toggle button in Observer pane header: 📝 Summary | 🔗 Graph
- Graph view renders nodes (atomic ideas) and edges (depends_on relationships)
- Nodes are clickable — clicking scrolls main chat to the source message
- Graph updates in real-time as Observer processes new content
- Basic zoom/pan interaction

### Epic 3: Tabbed Browsing (Alpha)

**US-3.1: Chrome-Style Tabs**
> As a user, I want browser-style tabs above the main chat pane, so I can have multiple conversations open simultaneously.

Acceptance Criteria:
- Tab bar with + button to create new tab
- Each tab has its own conversation + Observer pane state
- Tabs show conversation title (or "New Chat")
- Tabs can be closed with X button
- Active tab is visually highlighted
- Middle-click to close, Ctrl/Cmd+T for new tab, Ctrl/Cmd+W to close

**US-3.2: Tab-Specific Right Pane**
> As a user, each tab should have its own independent Observer/markdown pane, so switching tabs switches the right pane too.

Acceptance Criteria:
- Switching tabs swaps both main pane and right pane content
- Observer state is per-tab (different tabs can use different Observer models)
- Pane size preferences persist per tab

### Epic 4: Inline Thread Branching (Alpha)

**US-4.1: Branch Button on Responses**
> As a user, I want a `+` button on the right edge of every LLM response, so I can start a sub-conversation about that specific response.

Acceptance Criteria:
- `+` button appears on hover, right edge of assistant messages
- Clicking opens an indented sub-thread area below the message
- Sub-thread has its own input box
- Sub-thread inherits the parent conversation's model + context up to that message
- Multiple branches can exist on different messages in the same conversation

**US-4.2: Sub-Thread Conversation**
> As a user, I want to have a full back-and-forth conversation within a sub-thread, so I can deep-dive without polluting the main thread.

Acceptance Criteria:
- Sub-thread supports multiple turns (user → assistant → user → ...)
- Sub-thread messages stream in real-time
- Sub-thread can be collapsed/expanded
- Visual distinction (indentation, lighter background, vertical line connector)
- Sub-threads don't affect the main conversation's flow (next main message appears below all sub-threads of the previous message)

**US-4.3: Observer Captures Sub-Threads**
> As a user, I want the Observer Agent to also process sub-thread content, so no insights are lost.

Acceptance Criteria:
- Observer receives sub-thread content with context about which message it branched from
- Sub-thread ideas appear in the summary with a "branched from" indicator
- Graph view shows sub-thread nodes with a distinct visual style

### Epic 5: Collaborative Comments (Beta)

**US-5.1: Highlight and Comment**
> As a user, I want to highlight text in an LLM response and add a comment, like I would on Google Docs.

Acceptance Criteria:
- Select text in any assistant message → tooltip appears with "Add Comment" button
- Clicking opens a comment input anchored to the highlighted text
- Highlighted text gets a yellow background marker
- Comment is saved with exact text range

**US-5.2: LLM Reply to Comment**
> As a user, after I submit a comment on highlighted text, I want the LLM to automatically reply to my comment in the comment thread.

Acceptance Criteria:
- After user submits comment, LLM is called with: the highlighted text, the user's comment, and surrounding message context
- LLM reply appears in the comment sidebar thread
- User can reply again → LLM replies again (multi-turn comment thread)
- Comment thread uses the same model as the main conversation (or configurable)

**US-5.3: Comment Sidebar**
> As a user, I want a sidebar (or overlay) showing all comments on the current message, anchored to their highlighted text positions.

Acceptance Criteria:
- Comment markers in the message text (colored highlights)
- Clicking a marker opens the comment thread
- Comment threads can be resolved (hidden but not deleted)
- Badge count of open comments per message

### Epic 6: Left Sidebar Enhancements (Alpha + Beta)

**US-6.1: Markdown Files in Sidebar**
> As a user, I want to create and manage markdown files in the left sidebar alongside my chats, so I have a personal knowledge base.

Acceptance Criteria:
- "Files" section in sidebar, below or tabbed alongside "Chats"
- Create new file, rename, delete, organize in folders
- Clicking a file opens it in the right pane (replacing Observer temporarily)
- Files are searchable via the same search functionality

**US-6.2: Template Section in Sidebar**
> As a user, I want a "Templates" section in the sidebar where I can see and launch my saved templates.

Acceptance Criteria:
- "Templates" section in sidebar
- Clicking a template opens a new tab pre-configured with that template's settings
- Create, edit, delete templates via a template builder UI

### Epic 7: Template Tabs (Beta)

**US-7.1: Template Builder**
> As a user, I want to create a template that saves: LLM model, system prompt, parameters, Observer config, and data source connections.

Acceptance Criteria:
- Template builder accessible from sidebar Templates section
- Fields: name, description, model, endpoint, system prompt, parameters
- Observer config section: enable/disable, model, prompt
- Data sources section: add/remove connections

**US-7.2: Data Source Wiring**
> As a user, I want to connect REST APIs, web URLs, and local files as data sources in a template, so the LLM can reference external data.

Acceptance Criteria:
- REST API: configure URL, method, headers, body
- Web scrape: configure target URL, CSS selector for content extraction
- Local file: upload CSV/JSON/TXT, stored on server
- "Test connection" button for each data source
- Data is fetched server-side and injected into the LLM context

### Epic 8: SaaS Features (v1.0)

**US-8.1: User Authentication & Accounts**
> Already handled by LibreChat's existing auth (Passport.js, JWT, email verification).

**US-8.2: Subscription Billing**
> As a user, I want to manage my subscription (free BYOK tier vs. paid usage tier) from an account settings page.

**US-8.3: React Native Mobile App**
> As a user, I want to access my conversations and Observer summaries from my phone, synced to the same account.

---

## Success Criteria (Measurable)

| Metric | Target | Timeframe |
|--------|--------|-----------|
| MVP functional on local machine | All providers working, right pane editor works | 48 hours |
| Alpha: daily driver | Creator uses Loom as primary AI tool | 2 weeks |
| Beta: 10 beta testers | External users can sign up and use core features | 6 weeks |
| v1.0: paying subscribers | At least 1 paying customer | 3 months |
| Mobile app: TestFlight | iOS app syncs with web account | 3 months |

---

## Out of Scope (Explicitly NOT Building)

- Voice input/output (LibreChat has it; we'll keep it but not enhance it)
- Image generation (keep LibreChat's existing DALL-E support as-is)
- Custom-trained models or fine-tuning
- Plugin marketplace (templates serve this role instead)
- Real-time collaboration (multiple users in same conversation)
- AI-to-AI conversations (Observer watches but doesn't interject into main chat)
- Offline mode (requires internet for LLM API calls)
