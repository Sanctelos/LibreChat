# Loom — Database Schema

## Database: MongoDB (inherited from LibreChat)

LibreChat uses MongoDB with Mongoose ODM. We extend it with new collections. 
MongoDB does not use SQL or SQLite pragmas — it's a document store.

### Connection Configuration

```bash
# .env
MONGO_URI=mongodb://localhost:27017/thoughtsubstrate
MONGO_MAX_POOL_SIZE=20
MONGO_MIN_POOL_SIZE=5
MONGO_MAX_CONNECTING=10
```

---

## Existing Collections (LibreChat — DO NOT MODIFY SCHEMA)

These are managed by LibreChat core. We only ADD fields via Mongoose schema extension.

| Collection | Purpose | Key Fields |
|-----------|---------|------------|
| `users` | User accounts & auth | email, password, role, provider |
| `conversations` | Chat sessions | conversationId, user, title, endpoint, model |
| `messages` | Individual messages | messageId, conversationId, parentMessageId, sender, text |
| `presets` | Saved LLM configurations | presetId, user, endpoint, model, chatGptLabel |
| `files` | Uploaded file metadata | user, filepath, filename, type |
| `sessions` | Auth sessions | session data |

### Extension to `conversations` (via Mongoose schema plugin)

```javascript
// api/models/schema/conversationExtensions.js
const conversationExtensions = {
  tabId: { type: String, index: true, default: null },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Template', default: null },
  observerSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ObserverSession', default: null },
  hasThreads: { type: Boolean, default: false },
  hasComments: { type: Boolean, default: false },
};
```

---

## New Collections

### 1. `observersessions`

Stores the Observer Agent's state for each conversation.

```javascript
// api/models/ObserverSession.js
const observerSessionSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    index: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // Observer LLM configuration
  model: {
    type: String,
    required: true,
  },
  endpoint: {
    type: String,
    required: true,
    enum: ['openAI', 'anthropic', 'google', 'gptPlugins', 'custom'],
  },
  endpointName: {
    type: String,    // For custom endpoints like "OpenRouter"
    default: null,
  },
  systemPrompt: {
    type: String,
    default: `You are an Observer Agent. Your job is to monitor a conversation and maintain a structured summary.

INSTRUCTIONS:
1. After each new exchange, update the hierarchical summary below.
2. Use nested markdown headings (##, ###, ####) to reflect topic hierarchy.
3. For each atomic idea, include YAML front matter in a code block:
\`\`\`yaml
id: [short-kebab-case-id]
title: [brief title]
depends_on: [list of other idea IDs this builds on]
confidence: [high|medium|low]
source_message: [message number or ID]
tags: [relevant topic tags]
\`\`\`
4. Keep the summary concise but comprehensive.
5. Preserve previous content — append and restructure, don't delete.

OUTPUT FORMAT:
Return ONLY the updated markdown summary. No preamble, no explanation.`,
  },
  // Current state
  summaryMarkdown: {
    type: String,
    default: '# Session Summary\n\n*Waiting for conversation to begin...*',
  },
  atomicIdeas: [{
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    dependsOn: [{ type: String }],
    confidence: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    sourceMessageId: { type: String },
    tags: [{ type: String }],
  }],
  graphData: {
    nodes: [{
      id: String,
      label: String,
      group: String,
    }],
    edges: [{
      source: String,
      target: String,
      label: String,
    }],
  },
  // Tracking
  isActive: { type: Boolean, default: true },
  lastProcessedMessageId: { type: String, default: null },
  messageCount: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Indexes
observerSessionSchema.index({ conversationId: 1, user: 1 }, { unique: true });
observerSessionSchema.index({ isActive: 1 });
```

### 2. `threads`

Stores inline sub-threads branching from specific messages.

```javascript
// api/models/Thread.js
const threadSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    index: true,
  },
  parentMessageId: {
    type: String,
    required: true,
    index: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  model: { type: String },
  endpoint: { type: String },
  messages: [{
    messageId: {
      type: String,
      required: true,
      default: () => new mongoose.Types.ObjectId().toString(),
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    model: { type: String },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  isCollapsed: { type: Boolean, default: false },
}, {
  timestamps: true,
});

// Indexes
threadSchema.index({ conversationId: 1, parentMessageId: 1 });
```

### 3. `comments`

Stores inline annotations and their LLM reply threads.

```javascript
// api/models/Comment.js
const commentSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    index: true,
  },
  messageId: {
    type: String,
    required: true,
    index: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  highlightedText: {
    type: String,
    required: true,
  },
  highlightRange: {
    start: { type: Number, required: true },
    end: { type: Number, required: true },
  },
  thread: [{
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    model: { type: String, default: null },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  resolved: { type: Boolean, default: false },
}, {
  timestamps: true,
});

// Indexes
commentSchema.index({ conversationId: 1, messageId: 1 });
commentSchema.index({ resolved: 1 });
```

### 4. `templates`

Stores saved tab templates with full configuration.

```javascript
// api/models/Template.js
const templateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    maxlength: 100,
  },
  description: {
    type: String,
    maxlength: 500,
  },
  // Main chat config
  systemPrompt: { type: String, default: '' },
  model: { type: String, required: true },
  endpoint: { type: String, required: true },
  parameters: {
    temperature: { type: Number, default: 1.0 },
    topP: { type: Number, default: 1.0 },
    maxTokens: { type: Number, default: 4096 },
    frequencyPenalty: { type: Number, default: 0 },
    presencePenalty: { type: Number, default: 0 },
  },
  // Observer config
  observerConfig: {
    enabled: { type: Boolean, default: false },
    model: { type: String },
    endpoint: { type: String },
    systemPrompt: { type: String },
  },
  // Data sources
  dataSources: [{
    type: {
      type: String,
      enum: ['rest_api', 'web_scrape', 'local_file'],
      required: true,
    },
    name: { type: String, required: true },
    config: { type: mongoose.Schema.Types.Mixed },
  }],
  isPublic: { type: Boolean, default: false },
  usageCount: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Indexes
templateSchema.index({ user: 1, name: 1 }, { unique: true });
templateSchema.index({ isPublic: 1 });
```

### 5. `markdownfiles`

Stores user-created markdown documents.

```javascript
// api/models/MarkdownFile.js
const markdownFileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    maxlength: 200,
  },
  content: {
    type: String,
    default: '',
  },
  parentFolder: {
    type: String,
    default: null,
  },
  linkedConversations: [{
    type: String, // conversationId
  }],
  tags: [{ type: String }],
}, {
  timestamps: true,
});

// Indexes
markdownFileSchema.index({ user: 1, parentFolder: 1 });
markdownFileSchema.index({ user: 1, title: 'text' });
```

---

## Migration Strategy

### Phase 0 (48-Hour MVP)
1. New collections auto-create on first write (Mongoose handles this)
2. No migration needed for existing LibreChat data
3. Conversation extensions are additive — null defaults mean existing docs work fine

### Phase 1+ (Production)
```javascript
// migrations/001-add-conversation-extensions.js
// Backfill existing conversations with new fields
db.conversations.updateMany(
  { tabId: { $exists: false } },
  { $set: { tabId: null, templateId: null, observerSessionId: null, hasThreads: false, hasComments: false } }
);

// Create indexes on new collections
db.observersessions.createIndex({ conversationId: 1, user: 1 }, { unique: true });
db.threads.createIndex({ conversationId: 1, parentMessageId: 1 });
db.comments.createIndex({ conversationId: 1, messageId: 1 });
db.templates.createIndex({ user: 1, name: 1 }, { unique: true });
db.markdownfiles.createIndex({ user: 1, parentFolder: 1 });
```
