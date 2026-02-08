# Loom — Component Tree & State Management

## Component Hierarchy

```
<App>                                           // Root — providers, routing
├── <AuthProvider>                              // LibreChat existing
├── <RecoilRoot>                                // State management root
├── <QueryClientProvider>                       // React Query
│
├── <MainLayout>                                // Three-column layout wrapper
│   │
│   ├── <LeftSidebar>                           // LEFT COLUMN (existing, extended)
│   │   ├── <SidebarHeader>                     // Logo, collapse button
│   │   ├── <NewChatButton>                     // Creates new tab + conversation
│   │   ├── <SidebarTabs>                       // Toggle: Chats | Files | Templates
│   │   │   ├── tab: "Chats"
│   │   │   ├── tab: "Files"  ★ NEW
│   │   │   └── tab: "Templates"  ★ NEW
│   │   │
│   │   ├── <ConversationList>                  // Existing LibreChat component
│   │   │   └── <ConversationItem>              // Per-chat row
│   │   │
│   │   ├── <MarkdownFileList>  ★ NEW          // When "Files" tab active
│   │   │   ├── <FolderTree>
│   │   │   │   └── <FolderItem>
│   │   │   └── <FileItem>
│   │   │       └── onClick → opens in right pane
│   │   │
│   │   ├── <TemplateList>  ★ NEW              // When "Templates" tab active
│   │   │   └── <TemplateItem>
│   │   │       └── onClick → instantiates template in new tab
│   │   │
│   │   └── <SidebarFooter>                     // Settings, user menu
│   │
│   ├── <MainPane>                              // CENTER COLUMN
│   │   │
│   │   ├── <TabBar>  ★ NEW                    // Chrome-style tabs
│   │   │   ├── <Tab>                           // Per-tab: title, close button
│   │   │   │   ├── title (from conversation)
│   │   │   │   ├── <CloseButton>
│   │   │   │   └── active state styling
│   │   │   └── <NewTabButton>                  // + button
│   │   │
│   │   ├── <ChatHeader>                        // Model selector, parameter tuning
│   │   │   ├── <ModelSelector>                 // Existing LibreChat (endpoint + model)
│   │   │   └── <ParameterPanel>                // Existing LibreChat (temp, top_p, etc.)
│   │   │
│   │   ├── <MessageList>                       // Scrollable message area
│   │   │   └── <MessageGroup>                  // Per message
│   │   │       ├── <UserMessage>               // User's input
│   │   │       └── <AssistantMessage>          // LLM response (EXTENDED)
│   │   │           ├── <MessageContent>        // Rendered markdown
│   │   │           │   └── <CommentHighlight>  ★ NEW  // Yellow overlay per comment
│   │   │           ├── <BranchButton>  ★ NEW  // [+] on right edge, hover-reveal
│   │   │           ├── <CommentMarkers>  ★ NEW // Comment indicators in margin
│   │   │           ├── <MessageActions>        // Existing: copy, edit, regenerate
│   │   │           │
│   │   │           └── <InlineThreads>  ★ NEW // Nested sub-threads
│   │   │               └── <ThreadBlock>
│   │   │                   ├── <ThreadConnector>    // Vertical line
│   │   │                   ├── <ThreadMessage>      // Sub-thread messages
│   │   │                   ├── <ThreadInput>        // Mini chat input
│   │   │                   └── <CollapseToggle>     // Expand/collapse
│   │   │
│   │   ├── <CommentSidebar>  ★ NEW            // Overlay sidebar for comments
│   │   │   └── <CommentThread>
│   │   │       ├── <CommentHeader>             // Highlighted text preview
│   │   │       ├── <CommentEntry>              // User comment or LLM reply
│   │   │       ├── <CommentInput>              // Reply box
│   │   │       └── <ResolveButton>
│   │   │
│   │   └── <ChatInput>                         // Existing LibreChat (ChatForm)
│   │       ├── <TextArea>
│   │       ├── <FileUpload>
│   │       └── <SendButton>
│   │
│   └── <RightPane>  ★ NEW (replaces Artifacts) // RIGHT COLUMN
│       │
│       ├── <RightPaneHeader>
│       │   ├── <PaneToggle>                    // Observer | File Editor
│       │   ├── <ObserverModelSelector>         // LLM picker for Observer
│       │   ├── <ObserverToggle>                // Enable/disable
│       │   └── <ViewToggle>                    // 📝 Summary | 🔗 Graph
│       │
│       ├── <ObserverPane>                      // When Observer mode active
│       │   ├── <ObserverStatus>                // "Watching..." / "Processing..." / "Idle"
│       │   ├── <SummaryView>                   // Rendered markdown summary
│       │   │   └── <AtomicIdeaBlock>           // Collapsible YAML + content
│       │   └── <GraphView>                     // Knowledge graph visualization
│       │       └── <ForceGraph>                // react-force-graph-2d
│       │
│       ├── <MarkdownEditorPane>                // When editing a file or manual notes
│       │   ├── <EditorToolbar>                 // Bold, italic, headers, etc.
│       │   └── <MarkdownEditor>                // WYSIWYG markdown editor
│       │
│       └── <RightPaneResizer>                  // Drag handle for pane width
│
└── <Modals>                                    // Global modal layer
    ├── <TemplateBuilderModal>  ★ NEW
    │   ├── <TemplateBasicInfo>                 // Name, description
    │   ├── <TemplateModelConfig>               // Model, endpoint, params
    │   ├── <TemplateObserverConfig>            // Observer settings
    │   └── <TemplateDataSources>               // Data source wiring
    │       └── <DataSourceEditor>
    │           ├── <RestApiConfig>
    │           ├── <WebScrapeConfig>
    │           └── <LocalFileConfig>
    │
    └── <ParameterTuningModal>                  // Full-screen param editor
```

## State Management

### Recoil Atoms (Client State)

```typescript
// state/tabs.ts — TAB MANAGEMENT
interface Tab {
  id: string;
  conversationId: string | null;
  title: string;
  isLoading: boolean;
}

const tabListAtom = atom<Tab[]>({
  key: 'tabList',
  default: [{ id: 'default', conversationId: null, title: 'New Chat', isLoading: false }],
});

const activeTabIdAtom = atom<string>({
  key: 'activeTabId',
  default: 'default',
});

// state/observer.ts — OBSERVER AGENT STATE
interface ObserverState {
  isEnabled: boolean;
  model: string | null;
  endpoint: string | null;
  status: 'idle' | 'watching' | 'processing' | 'error';
  viewMode: 'summary' | 'graph';
  sessionId: string | null;
}

// One observer state per tab
const observerStateFamily = atomFamily<ObserverState, string>({
  key: 'observerState',
  default: {
    isEnabled: false,
    model: null,
    endpoint: null,
    status: 'idle',
    viewMode: 'summary',
    sessionId: null,
  },
});

// state/comments.ts — COMMENT SYSTEM
interface ActiveComment {
  messageId: string;
  commentId: string | null; // null if creating new
}

const activeCommentAtom = atom<ActiveComment | null>({
  key: 'activeComment',
  default: null,
});

const commentSidebarOpenAtom = atom<boolean>({
  key: 'commentSidebarOpen',
  default: false,
});

// state/threads.ts — INLINE THREADS
interface ThreadExpansionState {
  [parentMessageId: string]: boolean; // true = expanded
}

const threadExpansionFamily = atomFamily<ThreadExpansionState, string>({
  key: 'threadExpansion',
  default: {},
});

// state/rightPane.ts — RIGHT PANE MODE
type RightPaneMode = 'observer' | 'file-editor';

const rightPaneModeFamily = atomFamily<RightPaneMode, string>({
  key: 'rightPaneMode',
  default: 'observer',
});

const rightPaneWidthAtom = atom<number>({
  key: 'rightPaneWidth',
  default: 400, // pixels
});

// state/sidebar.ts — LEFT SIDEBAR
type SidebarTab = 'chats' | 'files' | 'templates';

const sidebarActiveTabAtom = atom<SidebarTab>({
  key: 'sidebarActiveTab',
  default: 'chats',
});
```

### React Query Keys (Server State)

```typescript
// All server data fetched/cached via React Query

const queryKeys = {
  // Observer
  observerSession: (conversationId: string) => ['observer', conversationId],
  
  // Threads
  threads: (conversationId: string) => ['threads', conversationId],
  thread: (threadId: string) => ['thread', threadId],
  
  // Comments
  comments: (messageId: string) => ['comments', messageId],
  conversationComments: (conversationId: string) => ['comments', 'conversation', conversationId],
  
  // Templates
  templates: () => ['templates'],
  template: (templateId: string) => ['template', templateId],
  
  // Markdown Files
  markdownFiles: () => ['markdownFiles'],
  markdownFile: (fileId: string) => ['markdownFile', fileId],
};
```

### Data Flow

```
User sends message in Main Pane
  │
  ├─→ React Query mutation → POST /api/messages (LibreChat core)
  │     └─→ SSE stream → MessageList updates
  │
  └─→ If Observer enabled:
        React Query mutation → POST /api/observer/process
          └─→ Observer LLM processes → returns markdown + YAML
                └─→ observerSession query invalidated
                      └─→ RightPane re-renders (SummaryView or GraphView)

User clicks [+] Branch button
  │
  └─→ ThreadBlock component mounts (expanded)
        └─→ User types in ThreadInput
              └─→ POST /api/threads (creates thread + first exchange)
                    └─→ SSE stream → ThreadMessage updates

User highlights text and adds comment
  │
  └─→ POST /api/comments (creates comment + triggers LLM reply)
        └─→ CommentSidebar opens
              └─→ CommentThread shows user comment + LLM reply
```

## File Locations (New Files to Create)

```
client/src/
├── components/
│   ├── Tabs/                    ★ NEW
│   │   ├── TabBar.tsx
│   │   ├── Tab.tsx
│   │   └── NewTabButton.tsx
│   ├── Observer/                ★ NEW
│   │   ├── ObserverPane.tsx
│   │   ├── ObserverHeader.tsx
│   │   ├── ObserverModelSelector.tsx
│   │   ├── SummaryView.tsx
│   │   ├── AtomicIdeaBlock.tsx
│   │   └── GraphView.tsx
│   ├── RightPane/               ★ NEW
│   │   ├── RightPane.tsx
│   │   ├── RightPaneHeader.tsx
│   │   ├── MarkdownEditorPane.tsx
│   │   └── RightPaneResizer.tsx
│   ├── Threads/                 ★ NEW
│   │   ├── InlineThreads.tsx
│   │   ├── ThreadBlock.tsx
│   │   ├── ThreadMessage.tsx
│   │   ├── ThreadInput.tsx
│   │   └── ThreadConnector.tsx
│   ├── Comments/                ★ NEW
│   │   ├── CommentSidebar.tsx
│   │   ├── CommentThread.tsx
│   │   ├── CommentHighlight.tsx
│   │   ├── CommentMarkers.tsx
│   │   └── SelectionPopover.tsx
│   ├── Sidebar/                 ★ EXTEND
│   │   ├── MarkdownFileList.tsx  ★ NEW
│   │   ├── FileItem.tsx          ★ NEW
│   │   ├── TemplateList.tsx      ★ NEW
│   │   ├── TemplateItem.tsx      ★ NEW
│   │   └── SidebarTabs.tsx       ★ NEW
│   └── Templates/               ★ NEW
│       ├── TemplateBuilderModal.tsx
│       ├── TemplateModelConfig.tsx
│       ├── TemplateObserverConfig.tsx
│       └── DataSourceEditor.tsx
├── state/                       ★ NEW
│   ├── tabs.ts
│   ├── observer.ts
│   ├── comments.ts
│   ├── threads.ts
│   ├── rightPane.ts
│   └── sidebar.ts
└── hooks/                       ★ NEW
    ├── useTabs.ts
    ├── useObserver.ts
    ├── useThreads.ts
    ├── useComments.ts
    └── useTextSelection.ts

api/
├── models/                      ★ NEW
│   ├── ObserverSession.js
│   ├── Thread.js
│   ├── Comment.js
│   ├── Template.js
│   └── MarkdownFile.js
├── routes/                      ★ NEW
│   ├── observer.js
│   ├── threads.js
│   ├── comments.js
│   ├── templates.js
│   ├── markdownFiles.js
│   └── dataSources.js
└── services/                    ★ NEW
    ├── observerService.js       // Observer Agent orchestration
    ├── threadService.js
    ├── commentService.js
    └── dataSourceService.js     // REST/scrape/file execution
```
