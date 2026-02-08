# Loom — Claude Code Instructions

## How to Use This Document Suite with Claude Code in Cursor

### The System

You have 9 documents that form a complete development blueprint:

| Document | Purpose | When to Reference |
|----------|---------|-------------------|
| `spec.md` | What we're building and why | Start of project, when confused about scope |
| `plan.md` | Technical architecture, data models, API contracts | Every coding session |
| `PRD.md` | User stories, acceptance criteria | When building a feature |
| `database-schema.md` | MongoDB schemas, indexes, migrations | When creating/modifying models |
| `component-tree.md` | React hierarchy, state, file locations | When building UI |
| `build-test-commands.md` | How to run, test, deploy | When starting work or debugging |
| `boundaries.md` | What NOT to do | Every coding session (have Claude Code read this) |
| `tasks/phase-0-mvp.md` | 48-hour MVP tasks | Days 1-2 |
| `tasks/phase-1-alpha.md` | Alpha tasks (weeks 1-2) | After MVP |
| `tasks/phase-2-beta.md` | Beta tasks (weeks 3-6) | After Alpha |

---

### Step 0: Project Setup

Before any coding, do this once:

1. **Fork LibreChat on GitHub:**
   - Go to https://github.com/danny-avila/LibreChat
   - Click "Fork" → fork to your account
   - Clone your fork: `git clone https://github.com/YOUR_USERNAME/LibreChat.git thoughtsubstrate`
   - `cd thoughtsubstrate`

2. **Copy all Loom docs into the project:**
   ```bash
   mkdir -p loom-docs/tasks
   # Copy all the .md files into loom-docs/
   ```

3. **Open in Cursor:**
   ```bash
   cursor .
   ```

4. **Open Claude Code** (Terminal → Claude Code, or Cmd+Shift+P → "Claude Code")

---

### Step 1: Prime Claude Code with Context

At the START of every coding session, send this to Claude Code:

```
Read these files to understand the project:
- loom-docs/boundaries.md (CRITICAL — rules you must follow)
- loom-docs/plan.md (architecture and tech decisions)
- loom-docs/component-tree.md (where files go)

I'm working on Task [X.Y] from loom-docs/tasks/phase-[N]-[name].md
Please read that task file now.
```

**Why:** Claude Code has limited context. Feeding it the right docs at the start of each session prevents it from making wrong assumptions.

---

### Step 2: Feed One Task at a Time

**NEVER** paste multiple tasks at once. The workflow is:

1. **Copy the task instructions** from the task file
2. **Paste into Claude Code** in Cursor
3. **Let it work** — it will create files, modify code, run commands
4. **Review the changes** — look at the git diff: `git diff`
5. **Test manually** — follow the "Verify" steps in the task
6. **Commit if it works:** `git add -A && git commit -m "Task 0.4: Right pane markdown editor"`
7. **If it doesn't work:** Tell Claude Code what's wrong. Be specific:
   - "The markdown editor renders but content doesn't save when I switch conversations"
   - "I get a 401 error when calling POST /api/observer/save"
   - NOT: "It doesn't work" (too vague)

---

### Step 3: How to Talk to Claude Code Effectively

**DO say:**
```
"The Observer API at POST /api/observer/process returns a 500 error. 
Here's the error from the backend console: [paste error].
The relevant code is in api/services/observerService.js.
Fix the issue."
```

**DON'T say:**
```
"It's broken, fix it"
```

**DO say:**
```
"Create the ThreadBlock component as described in component-tree.md.
It should render inline below assistant messages with a vertical connector line.
Use Tailwind CSS. Follow LibreChat's dark mode conventions.
The data comes from the useThreads hook which calls GET /api/threads/conversation/:id"
```

**DON'T say:**
```
"Make the thread thing"
```

**When Claude Code makes a mistake:**
```
"That's not right. You created a Redux store but we use Recoil (see boundaries.md).
Please redo this using Recoil atomFamily as described in component-tree.md."
```

---

### Step 4: Debugging Patterns

**When the app won't start:**
```
"Run `npm run backend:dev` and show me the full error output.
Then check: is MongoDB running? (docker compose ps)
Are all required .env variables set?"
```

**When a feature doesn't work:**
```
"Open browser DevTools Network tab. 
What's the HTTP status of the API call to [endpoint]?
If it's an error, show me the response body.
Then check the backend logs: what does the console show?"
```

**When you're lost in the codebase:**
```
"I need to understand how LibreChat handles [X]. 
Search the codebase for [relevant keyword] and show me 
the key files involved. Read them and explain the data flow."
```

---

### Step 5: Git Workflow

```bash
# Before each task
git status                    # Make sure working tree is clean
git checkout loom-customization  # Make sure you're on the right branch

# After each successful task
git add -A
git commit -m "Task X.Y: [brief description]"

# Periodically push to your fork
git push origin loom-customization

# To sync with upstream LibreChat (for bug fixes):
git fetch upstream
git merge upstream/main --no-edit  # May have conflicts — resolve carefully
```

---

### Step 6: When Things Go Really Wrong

If Claude Code has made a mess and nothing works:

```bash
# Option A: Undo the last task
git stash          # Save current changes
git log --oneline  # Find the last good commit
git reset --hard [commit-hash]

# Option B: Start the current task fresh
git checkout -- .  # Discard all uncommitted changes

# Option C: Nuclear option — start from a clean LibreChat
git checkout main
git checkout -b loom-v2  # Start a new branch
# Re-apply your earlier committed tasks with cherry-pick
```

---

### Quick Reference: Key LibreChat Files to Know

These are the files you'll reference most when telling Claude Code where to look:

```
# Configuration
.env                                    # API keys, database URL
librechat.yaml                          # Endpoint config, UI settings

# Backend entry point
api/server/index.js                     # Express app setup
api/server/routes.js                    # Route registration

# Frontend entry point
client/src/App.jsx                      # React root, providers
client/src/routes.jsx                   # Client-side routing

# State management
client/src/store/                       # Recoil atoms (existing)

# Chat components
client/src/components/Chat/             # Main chat area
client/src/components/Messages/         # Message rendering
client/src/components/Input/            # Chat input

# Side panel (what we're modifying/extending)
client/src/components/SidePanel/        # Right side panel

# Navigation (sidebar)
client/src/components/Nav/              # Left sidebar

# Data fetching
client/src/data-provider/              # React Query hooks, API calls

# LLM clients (backend)
api/app/clients/                       # OpenAIClient, AnthropicClient, etc.
api/server/services/                   # Business logic services

# Models
api/models/                            # Mongoose schemas
```

---

### Session Checklist

Before each coding session:
- [ ] Docker databases running: `docker compose ps` (mongodb + meilisearch = Up)
- [ ] Backend running: `npm run backend:dev` (no errors)
- [ ] Frontend running: `npm run frontend:dev` (no errors)
- [ ] Git clean: `git status` shows no uncommitted changes from last session
- [ ] Claude Code primed with boundaries.md + plan.md + current task

After each coding session:
- [ ] All new code committed: `git add -A && git commit -m "..."`
- [ ] App still boots without errors
- [ ] Pushed to fork: `git push origin loom-customization`
