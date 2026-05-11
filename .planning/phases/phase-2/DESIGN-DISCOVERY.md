# Design Discovery: Phase 2 — Sidebar + Toolbar + Header

## Current TopBar Inventory

### TopBar.tsx — What Exists

**Structure (170 lines):**
```
┌──────────────────────────────────────────────────────────┐
│ [Logo+Title]      [Query|Chat tabs]      [⚙] [─][□][✕] │
└──────────────────────────────────────────────────────────┘
```

**Height:** 52px (`style={{ height: 52 }}`)

**Left zone (flex-shrink: 0):**
- Sparkles icon in a 28×28 rounded gradient box (accent purple)
- "MagicDB" text label, weight 700, 15px

**Center zone (flex-shrink: 0):**
- `.tab-container` with two tabs: "Query" and "Chat"
- Active tab uses `layoutId="activeTabIndicator"` motion div for spring-animated underline
- Tab change controlled via `activeTab: TabId` prop

**Right zone (flex-shrink: 0):**
- Settings button (`.btn-ghost`, Settings icon)
- Window controls: Minimize (−), Maximize/Restore (□/Maximize2), Close (✕)
- Each `.window-control` is 40×52px, fills full TopBar height

**Props interface:**
```typescript
interface TopBarProps {
    activeTab: TabId;
    onTabChange: (tab: TabId) => void;
    onSettingsClick: () => void;
}
```

**Window controls:** Uses `@tauri-apps/api/window` `getCurrentWindow()` with resize listeners for maximize state.

---

## Current App Layout

### App.tsx — Layout Structure (206 lines)

```
App (100vh × 100vw, flex column)
├── TopBar (52px, flex-shrink: 0)
└── motion.div (flex: 1, overflow: hidden)
    └── Group (orientation: horizontal, react-resizable-panels)
        ├── Panel (defaultSize=60, minSize=35) → QueryWorkspace
        ├── Separator (3px wide, col-resize cursor)
        └── Panel (defaultSize=40, minSize=25) → MagicChat
```

**Resizable panel library:** `react-resizable-panels` — `Panel`, `Group`, `Separator` components.

**Separator styling** (inline):
- Width: 3px
- Background: `var(--color-border)`
- Cursor: `col-resize`
- Transition: `background 0.15s ease`

**Settings modal:** Separate `<SettingsScreen>` overlay, toggled by `showSettings` state.

**Keyboard shortcuts already implemented:**
- `Ctrl/Cmd+K`: Focus textarea (query editor)
- `Escape`: Close settings modal

**CSS variables used for theming:**
- `--color-bg-primary` for app background
- `--color-bg-secondary` for TopBar
- `--color-border` for separators

---

## Phase 2 Component Inventory Needed

### 1. Sidebar (NEW — does not exist)

**Purpose:** Show saved DB connections, allow add/edit/delete, indicate active connection.

**Not yet designed — will be defined in wireframe stage.**

**Expected interface (from PLAN.md):**
- Width: 240px default, 180px min, 400px max
- Resizable via drag handle (likely a `Separator` component from react-resizable-panels)
- Collapsible via View → Toggle Sidebar
- Shows: connection list (icon + name), active indicator (green dot + accent border), add/edit/delete buttons
- Empty state: "No connections yet. Click + to add one."

**State needed from App:**
- List of saved connections (loaded from Tauri store)
- `activeDbId` to highlight the active connection
- Callbacks for: add, edit, delete, select connection

**CSS classes needed (new):**
- `.sidebar`
- `.sidebar-header`
- `.sidebar-item`
- `.sidebar-item-active`

### 2. Toolbar (NEW — does not exist)

**Purpose:** Quick access buttons for Import/Export/New Query/Execute.

**Not yet designed — will be defined in wireframe stage.**

**Expected interface (from PLAN.md):**
- Height: 44px
- Background: `var(--color-bg-secondary)` (matches TopBar)
- Bottom border: `1px solid var(--color-border)`
- Four buttons:
  - **Import** (Download icon): always enabled, stub action
  - **Export** (Upload icon): always enabled, stub action
  - **New Query** (FilePlus icon): always enabled, clears editor
  - **Execute** (Play icon, `.btn-primary`): disabled when no query

**Keyboard shortcuts:**
- `Ctrl/Cmd+N`: New Query
- `Ctrl/Cmd+Enter`: Execute
- `Ctrl/Cmd+S`: Export (stub)
- `Ctrl/Cmd+I`: Import (stub)

**CSS classes needed (new):**
- `.toolbar`

### 3. Header Menus (File/View/Help — NEW)

**Purpose:** Application-level actions accessible from TopBar.

**Not yet designed — will be defined in wireframe stage.**

**Menu structure (from PLAN.md):**
- **File**: New Connection, Import, Export, Settings, separator, Exit
- **View**: Toggle Sidebar (checkmark when visible), Zoom In, Zoom Out
- **Help**: Documentation, About

**Implementation:** Use `@radix-ui/react-dropdown-menu` (already in package.json per PLAN.md).

**Integration points:**
- File → New Connection: open connection modal
- File → Settings: toggle `showSettings`
- File → Exit: call `appWindow.close()`
- View → Toggle Sidebar: toggle sidebar visibility state in App

---

## Current CSS Classes Available (index.css)

**Button system:**
- `.btn-primary` — gradient accent, 8px 20px padding, white text
- `.btn-secondary` — tertiary bg + border, 6px 14px padding
- `.btn-ghost` — transparent, 6px 10px padding

**Layout/components:**
- `.glass-panel` — backdrop blur + surface bg + border
- `.card` — bg-secondary + border + radius-xl + 20px padding
- `.card-interactive` — card with hover shadow/border transition
- `.badge`, `.badge-accent`, `.badge-success`, `.badge-error`
- `.tab-container`, `.tab`, `.tab-active`
- `.window-control`, `.window-control-close`
- `.input-field`, `.select-field`
- `.sql-block`, `.sql-block-wrapper`, `.copy-btn`
- `.results-table`
- `.backdrop`, `.backdrop-welcome`, `.backdrop-settings`
- `.welcome-card`, `.settings-card`
- `.typing-dot`

**Animations defined:**
- `slideIn`, `fadeIn`, `shimmer`, `spin`, `pulse`, `bounce`, `scaleIn`

**Resize handle styles:**
```css
[data-panel-group-direction="horizontal"]>[data-resize-handle-active] {
  background-color: var(--color-accent) !important;
}
[data-resize-handle] {
  background-color: var(--color-border);
  transition: background-color 0.15s ease;
}
[data-resize-handle]:hover {
  background-color: var(--color-accent);
}
```

---

## Phase 2 Design Gaps

| Gap | Details |
|-----|---------|
| **No Sidebar component** | Needs new `Sidebar.tsx` with connection list UI |
| **No Toolbar component** | Needs new `Toolbar.tsx` with action buttons |
| **No header menus** | TopBar must gain File/View/Help dropdowns |
| **No sidebar CSS** | Need `.sidebar`, `.sidebar-header`, `.sidebar-item`, `.sidebar-item-active` |
| **No toolbar CSS** | Need `.toolbar` container class |
| **TopBar layout change** | Must fit File/View/Help menus between logo and tabs |
| **Sidebar resizing** | Needs to integrate with react-resizable-panels or custom drag |
| **App state expansion** | Need `activeDbId`, sidebar visibility, toolbar callback props |
| **No keyboard shortcut system** | Shortcuts for toolbar actions need to be added to App.tsx |
| **Radix dropdown dependency** | Need to verify `@radix-ui/react-dropdown-menu` is installed |
| **No connection modal** | Sidebar needs to open a connection add/edit form |
| **Animation springs available** | `springs.tabSlide`, `springs.buttonPress`, `springs.layoutSpring` all ready to use |

---

## Opportunities

### Clean Integration Points

1. **Sidebar resizing:** The `Separator` component from `react-resizable-panels` is already used between QueryWorkspace and MagicChat. Same pattern can extend to sidebar: `Group` with `Panel` (sidebar) + `Separator` + `Panel` (content area).

2. **Design token reuse:** All Midnight Studio tokens are already in CSS variables. Sidebar and Toolbar should exclusively use existing tokens — no new colors needed.

3. **Framer Motion springs:** `springs.layoutSpring` (stiffness 500, damping 35) is already defined for layout animations — ideal for sidebar show/hide.

4. **Existing button system:** `.btn-ghost` is perfect for toolbar icon buttons; `.btn-primary` is ready for the Execute button.

5. **Lucide icons:** All needed icons are available in lucide-react (Download, Upload, FilePlus, Play, Folder, Eye, HelpCircle, Plus, Pencil, Trash2, etc.).

6. **Toast system:** `sonner` Toaster is already configured in App.tsx — toolbar stub actions can use `toast.info("...")` immediately.

7. **Window controls already in TopBar:** Tauri window controls are fully implemented — no work needed there.

8. **Connection storage:** App.tsx already uses `@tauri-apps/plugin-store` to save/load settings — sidebar connections can follow the same pattern.

---

## Components to be Created/Modified

| File | Action | Purpose |
|------|--------|---------|
| `src/components/Sidebar.tsx` | **CREATE** | DB connection list with add/edit/delete |
| `src/components/Toolbar.tsx` | **CREATE** | Import/Export/New Query/Execute buttons |
| `src/components/TopBar.tsx` | **MODIFY** | Add File/View/Help dropdown menus |
| `src/App.tsx` | **MODIFY** | Add Sidebar + Toolbar to layout, new state |
| `src/index.css` | **MODIFY** | Add sidebar/toolbar CSS classes |
| `src/components/ConnectionModal.tsx` | **MAYBE CREATE** | Inline modal for add/edit connection (reuse SettingsScreen pattern) |

---

## Discovery Complete

The Phase 2 layout requires adding two new major components (Sidebar, Toolbar) and extending the TopBar with dropdown menus. The entire Midnight Studio design system is already in place — Phase 2 components should use existing tokens exclusively. The react-resizable-panels library is already used for the content split and can extend to sidebar resizing. Radix UI dropdown is available for header menus. All animations use Framer Motion springs already defined.
