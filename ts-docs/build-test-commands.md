# Loom — Build, Test & Run Commands

## Prerequisites

```bash
# Required software
node --version    # Must be >= 18.x
npm --version     # Must be >= 9.x
docker --version  # Must be >= 24.x
git --version     # Any recent version

# macOS: Install if missing
brew install node
brew install --cask docker
```

## Initial Setup (48-Hour MVP)

### Step 1: Fork and Clone LibreChat

```bash
# Fork danny-avila/LibreChat on GitHub first, then:
git clone https://github.com/YOUR_USERNAME/LibreChat.git loom
cd thoughtsubstrate
git remote add upstream https://github.com/danny-avila/LibreChat.git

# Create a working branch
git checkout -b loom-customization
```

### Step 2: Environment Configuration

```bash
# Copy example env
cp .env.example .env

# Edit .env with your actual keys:
# Required edits (open in Cursor):
```

**Critical `.env` values to set:**
```bash
# === LLM API Keys ===
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
GOOGLE_KEY=your-google-gemini-key

# === xAI (Grok) — configured via librechat.yaml, not .env ===
# === OpenRouter — configured via librechat.yaml, not .env ===

# === App Settings ===
CREDS_KEY=your-random-32-char-string
CREDS_IV=your-random-16-char-string
JWT_SECRET=your-random-secret-string
JWT_REFRESH_SECRET=your-random-refresh-secret

# === MongoDB (Docker handles this) ===
MONGO_URI=mongodb://mongodb:27017/thoughtsubstrate

# === Endpoints to enable ===
ENDPOINTS=openAI,anthropic,google,custom

# === Allow registration (for dev) ===
ALLOW_REGISTRATION=true
ALLOW_SOCIAL_LOGIN=false
```

### Step 3: LibreChat YAML Configuration

```bash
# Create librechat.yaml at project root
touch librechat.yaml
```

```yaml
# librechat.yaml
version: 1.2.8
cache: true

interface:
  sidePanel: true
  parameters: true
  presets: true
  prompts: true
  bookmarks: true

endpoints:
  custom:
    # xAI (Grok)
    - name: "xAI"
      apiKey: "${XAI_API_KEY}"
      baseURL: "https://api.x.ai/v1"
      models:
        default: ["grok-2-latest"]
        fetch: true
      titleConvo: true
      titleModel: "grok-2-latest"
      modelDisplayLabel: "xAI"

    # OpenRouter (DeepSeek, etc.)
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
```

**Add to `.env`:**
```bash
XAI_API_KEY=your-xai-grok-key
OPENROUTER_KEY=your-openrouter-key
```

### Step 4: Docker Setup

```bash
# Start with Docker (recommended for MVP)
docker compose up -d

# Verify all services are running:
docker compose ps
# Should show: api, mongodb, meilisearch all "Up"

# View logs if something fails:
docker compose logs -f api
```

**Access:** Open `http://localhost:3080` in your browser.

## Development Mode (After MVP — for custom development)

### Option A: Full Local Dev (recommended for Cursor + Claude Code)

```bash
# Start only the databases in Docker:
docker compose up -d mongodb meilisearch

# Install dependencies:
npm ci

# Start backend (watches for changes):
npm run backend:dev

# In a SECOND terminal, start frontend (watches for changes):
npm run frontend:dev

# Backend: http://localhost:3080
# Frontend dev server: http://localhost:3090 (proxies to backend)
```

### Option B: Docker for everything

```bash
# Rebuild after code changes:
docker compose build api
docker compose up -d

# Or use the override for development:
cp docker-compose.override.yml.example docker-compose.override.yml
docker compose up -d
```

## Key Commands Reference

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `npm run backend` | Start backend (production mode) | Deploying |
| `npm run backend:dev` | Start backend (dev, auto-reload) | **Daily development** |
| `npm run frontend:dev` | Start frontend (dev, HMR) | **Daily development** |
| `npm run build` | Build frontend for production | Before deploying |
| `npm run build:clean` | Clean build frontend | If build is stale |
| `npm ci` | Install dependencies (clean) | After git pull |
| `npm install` | Install dependencies | After adding a package |
| `docker compose up -d` | Start all Docker services | First run / production |
| `docker compose down` | Stop all Docker services | Shutting down |
| `docker compose logs -f api` | Tail API logs | Debugging |

## Testing

LibreChat uses Jest + Playwright. We extend with our own tests.

```bash
# Run all existing tests
npm test

# Run tests in watch mode (during development)
npm test -- --watch

# Run specific test file
npm test -- --testPathPattern="observer"

# Run e2e tests (requires running app)
npx playwright test

# Run linting
npm run lint

# Run linting with auto-fix
npm run lint:fix

# Type checking (if TypeScript)
npx tsc --noEmit
```

### Test file locations for new code:

```
# Backend tests
api/test/
├── observer.test.js
├── threads.test.js
├── comments.test.js
├── templates.test.js
└── markdownFiles.test.js

# Frontend tests
client/src/
├── components/Tabs/__tests__/TabBar.test.tsx
├── components/Observer/__tests__/ObserverPane.test.tsx
├── components/Threads/__tests__/InlineThreads.test.tsx
├── components/Comments/__tests__/CommentSidebar.test.tsx
└── hooks/__tests__/useObserver.test.ts
```

### Test coverage expectations:

| Area | Coverage Target | Rationale |
|------|----------------|-----------|
| API routes (new) | 80%+ | Critical paths, auth, error handling |
| Mongoose models (new) | 90%+ | Validation, defaults, indexes |
| Observer service | 70%+ | Complex but partly LLM-dependent |
| React components (new) | 60%+ | UI components are visually verified |
| Recoil state | 80%+ | State logic must be reliable |

## Deployment Commands (Phase 3)

```bash
# Build production image
docker build -t loom:latest .

# Push to registry
docker tag thoughtsubstrate:latest your-registry.com/thoughtsubstrate:latest
docker push your-registry.com/thoughtsubstrate:latest

# Deploy on VPS with Docker Compose
scp docker-compose.prod.yml user@server:~/thoughtsubstrate/
scp .env.production user@server:~/thoughtsubstrate/.env
ssh user@server "cd ~/thoughtsubstrate && docker compose -f docker-compose.prod.yml up -d"
```
