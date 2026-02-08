# Loom — Product Specification

> Codename: **Loom** — Weaving threads of thought across LLMs.

## 1. What We're Building

Loom is a multi-LLM chat platform built on top of LibreChat that introduces three innovations missing from every existing AI chat tool:

1. **The Observer Agent** — A secondary LLM running in a right-side panel that autonomously monitors your main conversation, maintains a living hierarchical summary with YAML-tagged atomic ideas, maps dependencies between ideas, and can toggle between a linear summary view and a knowledge graph node view.

2. **Inline Thread Branching** — Every LLM response has a `+` button on its right edge. Clicking it spawns a nested sub-thread inline (indented below the parent message) for deep-diving into a specific idea without leaving the conversation context.

3. **Collaborative Commenting** — Highlight any text in an LLM response, add a comment, and the LLM responds directly in a Google Docs-style comment thread sidebar anchored to your highlighted text.

These sit on top of a polished consumer-grade experience: Chrome-style tabbed browsing of chats, a left sidebar with both chats and user-created markdown files, template tabs with pre-wired data sources, and full GUI-based LLM parameter tuning.

## 2. Why We're Building It

**Personal motivation:** Satisfy deep curiosity — build the AI tool you actually want to use for research and thinking.

**Business motivation:** Sell subscriptions to general consumers who want a better ChatGPT. Hybrid model: small platform fee + BYOK free tier + paid tier with usage credits.

**Market gap:** Every LLM wrapper (ChatGPT, Claude.ai, Poe, TypingMind, LibreChat) treats conversations as disposable linear threads. None offer:
- An autonomous side-agent that tracks your thinking
- Inline branching without leaving context
- Collaborative annotation of AI responses

## 3. User Journeys

### Journey 1: "Deep Research Session"
1. User opens Loom, creates a new tab
2. Selects Claude Opus as main LLM, selects GPT-4o-mini as Observer Agent
3. Starts asking questions about quantum computing
4. Observer Agent automatically builds a hierarchical summary: `## Quantum Computing > ### Qubits > #### Superposition`
5. Each atomic idea gets a YAML tag: `id: qc-001, depends_on: [], confidence: high`
6. User toggles Observer to knowledge graph view — sees nodes and edges
7. User sees an interesting claim in message #5, clicks `+` on the right edge
8. An inline sub-thread opens. User asks "Can you elaborate on decoherence specifically?"
9. Sub-thread gets its own mini-conversation, indented below message #5
10. Observer Agent captures the sub-thread findings too
11. User highlights a sentence in the LLM's response about error correction
12. Adds comment: "Is this still true as of 2025?"
13. LLM replies in the comment sidebar: "Yes, recent papers from IBM confirm..."
14. User switches to the Observer panel markdown, edits it manually, saves

### Journey 2: "Template Tab for Market Research"
1. User creates a template tab called "Competitor Analysis"
2. Configures: System prompt ("You are a market research analyst..."), LLM (Claude Sonnet), data sources (REST API to CrunchBase, web scraping enabled)
3. Saves template. Now every time they open this template, it's pre-configured
4. User starts chatting. LLM can pull live data from configured APIs
5. Observer Agent summarizes findings into a structured competitive matrix

### Journey 3: "Casual Quick Chat"
1. User opens Loom, types a question in the default tab
2. Gets a response. No Observer Agent needed — it's optional
3. Switches LLM mid-chat from GPT-4o to DeepSeek via OpenRouter
4. Continues conversation seamlessly

## 4. Success Criteria

### 48-Hour MVP (Personal Use)
- [ ] LibreChat running locally via Docker on macOS
- [ ] All 5 providers configured: Anthropic, OpenAI, xAI, Google, OpenRouter
- [ ] Basic right-pane markdown editor (manual read/write, not yet autonomous)
- [ ] LLM parameter tuning GUI functional
- [ ] Can switch between models mid-conversation

### 2-Week Alpha
- [ ] Chrome-style tabs working
- [ ] Observer Agent: basic auto-summarization with selected LLM
- [ ] Inline thread branching (+ button, nested sub-threads)
- [ ] Left sidebar shows markdown files alongside chats

### 6-Week Beta
- [ ] Comment system (highlight → comment → LLM reply in sidebar)
- [ ] Observer Agent: YAML atomic idea tagging
- [ ] Observer Agent: knowledge graph toggle view
- [ ] Template tabs with saved configs + data source wiring

### 3-Month v1.0 (SaaS Launch)
- [ ] Multi-tenant deployment with user auth + subscription billing
- [ ] Hybrid billing: platform fee + BYOK + usage credits
- [ ] React Native mobile app synced to same account/data
- [ ] Template marketplace (share/sell templates)

## 5. Constraints

### Technical
- **Base:** LibreChat (ISC license, open source, forkable)
- **Stack:** React + Recoil + Tailwind + shadcn/ui (frontend), Express + MongoDB + Mongoose (backend)
- **Must maintain LibreChat upgrade compatibility** where possible — prefer additive changes over core rewrites
- **48-hour MVP must run locally on macOS via Docker**
- **All LLM calls go through existing LibreChat provider abstraction** — no custom HTTP clients

### Business
- Single developer (non-technical, using Claude Code in Cursor)
- Must be incrementally buildable — each phase must be usable on its own
- Must support eventual multi-user SaaS deployment
- Must support eventual React Native mobile client

### Design
- Target user: general consumer wanting a better ChatGPT
- UI must not feel overwhelming — advanced features (Observer, branching, comments) should be discoverable but not mandatory
- Default experience should feel as simple as ChatGPT
