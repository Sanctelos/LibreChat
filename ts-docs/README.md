# 🧵 Loom — Development Blueprint

> **Codename:** Loom — Weaving threads of thought across LLMs
> **Created:** February 7, 2026
> **Status:** Pre-development (documentation phase)

---

## What Is Loom?

A multi-LLM chat platform built on LibreChat with three innovations:

1. **Observer Agent** — A secondary LLM that autonomously monitors your conversation, builds a hierarchical summary with YAML-tagged atomic ideas, and renders a toggleable knowledge graph.

2. **Inline Thread Branching** — Click `+` on any LLM response to open a nested sub-conversation for deep-diving without leaving context.

3. **Collaborative Commenting** — Highlight LLM text, add comments, and get LLM replies in a Google Docs-style sidebar.

Plus: Chrome-style tabs, markdown file management, template tabs with data source wiring, and full LLM parameter tuning.

---

## Document Map

Start with `claude-code-instructions.md` — it tells you how to use everything else.

| # | Document | What It Contains |
|---|----------|-----------------|
| 1 | [claude-code-instructions.md](./claude-code-instructions.md) | **START HERE.** How to use these docs with Claude Code in Cursor |
| 2 | [spec.md](./spec.md) | Product definition, user journeys, success criteria, constraints |
| 3 | [PRD.md](./PRD.md) | User stories with acceptance criteria, organized by epic |
| 4 | [plan.md](./plan.md) | Architecture, stack, data models, API contracts, phased plan |
| 5 | [database-schema.md](./database-schema.md) | MongoDB schemas, indexes, migration strategy |
| 6 | [component-tree.md](./component-tree.md) | React hierarchy, Recoil state, file locations |
| 7 | [build-test-commands.md](./build-test-commands.md) | Setup, run, test, deploy commands |
| 8 | [boundaries.md](./boundaries.md) | Rules, naming conventions, what to never do |
| 9 | [tasks/phase-0-mvp.md](./tasks/phase-0-mvp.md) | **48-hour MVP** — 8 tasks, step by step |
| 10 | [tasks/phase-1-alpha.md](./tasks/phase-1-alpha.md) | **Alpha (weeks 1-2)** — tabs, threads, YAML, files |
| 11 | [tasks/phase-2-beta.md](./tasks/phase-2-beta.md) | **Beta (weeks 3-6)** — comments, graph, templates |

---

## Phase Overview

```
Phase 0: 48-Hour MVP .............. You're here
  → LibreChat + all providers + right-pane markdown editor + Observer Agent v0

Phase 1: Alpha (Weeks 1-2)
  → Chrome tabs + inline thread branching + YAML ideas + sidebar files

Phase 2: Beta (Weeks 3-6)
  → Comment system + knowledge graph + template tabs + data sources

Phase 3: SaaS Launch (Weeks 7-12)
  → Multi-tenant auth + Stripe billing + VPS deployment + React Native
```

---

## Quick Start (Right Now)

1. Read `claude-code-instructions.md`
2. Fork LibreChat: `https://github.com/danny-avila/LibreChat`
3. Open `tasks/phase-0-mvp.md`
4. Start with Task 0.1
5. Feed each task to Claude Code in Cursor, one at a time
