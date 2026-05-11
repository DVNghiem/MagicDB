# Plan: Phase 2 — Sidebar + Toolbar + Header Menu

**Phase:** 2
**Based on:** `.planning/phases/phase-2/DISCUSS.md` (5 decisions)
**Status:** Draft

---

## Overview

Add an app shell with: database sidebar (list/select/manage connections), header dropdown menus (File/View/Help), and a toolbar (Import/Export/New Query/Execute).

---

## Architecture

### New Layout Hierarchy

```
┌─────────────────────────────────────────────────────────┐
│  TopBar: [Logo] [File] [View] [Help] | [Tabs] | [─□✕] │  ← Header (52px)
├─────────────────────────────────────────────────────────┤
│  Toolbar: [📥 Import] [📤 Export] [📄 New] [▶ Execute] │  ← Toolbar (~44px)
├────────────┬────────────────────────────────────────────┤
│            │                                             │
│  Sidebar  │        QueryWorkspace | MagicChat           │
│  (DB list)│        (resizable panels)                  │
│  (~240px) │                                             │
│            │                                             │
└────────────┴────────────────────────────────────────────┘
```

### Sidebar Width
- Default: 240px
- Min: 180px, Max: 400px
- Resizable via drag handle

---

## Wave Structure

```
Wave 1 (Parallel) — Foundation
├── 1.1 App shell layout restructure (sidebar + toolbar zones)
├── 1.2 Sidebar component (DB list, add/edit/delete)
└── 1.3 Header menus (File/View/Help dropdowns)

Wave 2 (Parallel) — Toolbar & Wiring
├── 2.1 Toolbar component
├── 2.2 Keyboard shortcuts
└── 2.3 Sidebar ↔ QueryWorkspace integration

Wave 3 — Polish
├── 3.1 Toolbar button actions (Import/Export/New Query/Execute)
├── 3.2 Sidebar DB activation state
└── 3.3 Final verification
```

---

## Tasks

### Wave 1: Foundation

#### Task 1.1 — App shell layout restructure
**Traces:** D-01 (Sidebar), D-02 (Header Menus), D-03 (Toolbar)
**Files:** `src/App.tsx`, `src/index.css`
**Description:** Restructure App.tsx to support the new layout: TopBar + Toolbar + Sidebar + Content panels.

**Steps:**
1. Read current `App.tsx` to understand existing structure (TopBar + resizable panels)
2. Restructure the layout to add a sidebar zone (left) and toolbar zone (between TopBar and content)
3. Add `Sidebar` component to the left of the resizable panels
4. Add `Toolbar` component between TopBar and content
5. Ensure sidebar is resizable (use react-resizable-panels or a simple drag handle)
6. Make sidebar collapsible via View → Toggle Sidebar (menu item)
7. Pass appropriate props: sidebar visibility, active DB, toolbar state
8. Update `index.css` with any new layout-related CSS classes if needed

#### Task 1.2 — Sidebar component (DB list + CRUD)
**Traces:** D-01 (Sidebar Scope), D-04 (Acceptance Criteria)
**Files:** `src/components/Sidebar.tsx` (NEW)
**Description:** Create the database sidebar with connection list, add/edit/delete functionality.

**Steps:**
1. Create `src/components/Sidebar.tsx`
2. Load saved connections from Tauri store (`settings.json` via `@tauri-apps/plugin-store`)
3. Display list of saved connections (DB type icon + name)
4. Show which connection is currently active (highlight with accent color)
5. Click a connection → activate it (call `connect_database` invoke, update `activeDbId`)
6. Add "Add Connection" button → opens `ConnectionModal` (inline form or small dialog)
7. Edit button (pencil icon) on each connection → edit in `ConnectionModal`
8. Delete button (trash icon) → confirm → remove from store
9. Empty state: "No connections yet. Click + to add one."
10. Style with new CSS classes: `.sidebar`, `.sidebar-header`, `.sidebar-item`, `.sidebar-item-active`
11. Use `framer-motion` for list item stagger and sidebar slide-in/out when toggling

#### Task 1.3 — Header menus (File/View/Help dropdowns)
**Traces:** D-02 (Header Menus), D-04 (Acceptance Criteria)
**Files:** `src/components/TopBar.tsx`
**Description:** Add File, View, Help dropdown menus to the TopBar.

**Steps:**
1. Read `TopBar.tsx` — currently has logo + tabs + settings + window controls
2. Insert three dropdown menus between logo and tab toggle:
   - **File** (folder icon): New Connection, Import, Export, Settings, separator, Exit
   - **View** (eye icon): Toggle Sidebar (checkmark when visible), Zoom In, Zoom Out
   - **Help** (help-circle icon): Documentation, About
3. Use `@radix-ui/react-dropdown-menu` (already in dependencies) for accessible dropdowns
4. Each menu item fires appropriate action:
   - `File → New Connection`: open connection modal in sidebar
   - `File → Import`: trigger file import (TODO: stub for now)
   - `File → Export`: trigger file export (TODO: stub for now)
   - `File → Settings`: toggle `showSettings` in App
   - `File → Exit`: call `appWindow.close()`
   - `View → Toggle Sidebar`: toggle sidebar visibility in App state
   - `View → Zoom In/Out`: adjust CSS zoom or font scale (stub for now)
   - `Help → About`: show about dialog
5. Style menu items with `var(--color-text-secondary)` default, hover with `var(--color-bg-hover)` and `var(--color-text-primary)`
6. Add keyboard shortcuts to menu labels (e.g., `Ctrl+N` for New Connection)
7. Add separator items (`<DropdownMenuSeparator>`) between logical groups

---

### Wave 2: Toolbar & Wiring

#### Task 2.1 — Toolbar component
**Traces:** D-03 (Toolbar), D-04 (Acceptance Criteria)
**Files:** `src/components/Toolbar.tsx` (NEW)
**Description:** Create the toolbar below TopBar with Import/Export/New Query/Execute buttons.

**Steps:**
1. Create `src/components/Toolbar.tsx`
2. Four buttons with icons (from lucide-react):
   - **Import** (Download icon): stub action, show `toast.info("Import coming soon")`
   - **Export** (Upload icon): stub action, show `toast.info("Export coming soon")`
   - **New Query** (FilePlus icon): clears query editor + focuses it
   - **Execute** (Play icon): triggers query execution (wired to `QueryWorkspace`)
3. Button states:
   - Import, Export, New Query: always enabled
   - Execute: disabled when no query in editor (pass `hasQuery` prop)
4. Style: `.toolbar` container with `44px` height, `var(--color-bg-secondary)` background, bottom border
5. Buttons: `.btn-ghost` style with icon + label, 8px gap
6. Execute button: `.btn-primary` style with accent gradient (stands out as primary action)
7. Add keyboard shortcut hints on buttons (small badge): `⌘N` for New Query, `⌘↵` for Execute
8. Add tooltip on hover using Radix Tooltip (`@radix-ui/react-tooltip`)

#### Task 2.2 — Keyboard shortcuts
**Traces:** D-03 (Toolbar keyboard shortcuts), D-04
**Files:** `src/App.tsx`
**Description:** Add global keyboard shortcuts for toolbar and menu actions.

**Steps:**
1. Read `App.tsx` — already has `Ctrl+K` to focus query
2. Add shortcuts:
   - `Ctrl/Cmd+N`: New Query (clear editor + focus)
   - `Ctrl/Cmd+Enter`: Execute query (if query exists)
   - `Ctrl/Cmd+S`: Save / Export (stub)
   - `Ctrl/Cmd+I`: Import (stub)
   - `Ctrl/Cmd+B`: Toggle sidebar
3. Update `handleKeyDown` in App.tsx with new shortcuts
4. Add `Ctrl+,` to open Settings (standard desktop shortcut)
5. Shortcuts should be disabled when focus is in an input field (except query editor shortcuts)

#### Task 2.3 — Sidebar ↔ QueryWorkspace integration
**Traces:** D-01 (Sidebar DB selection), D-04
**Files:** `src/App.tsx`, `src/components/QueryWorkspace.tsx`, `src/components/MagicChat.tsx`
**Description:** Connect sidebar DB selection to the active connection used by QueryWorkspace and MagicChat.

**Steps:**
1. Add `activeDbId` state to `App.tsx`
2. Pass `activeDbId` to `QueryWorkspace` and `MagicChat`
3. In `QueryWorkspace` and `MagicChat`, use the `activeDbId` to determine which DB to query against
4. When sidebar connection changes → update `activeDbId` → re-introspect schema → update `isConnected` state
5. Show active DB name in sidebar with green dot indicator
6. When no DB is active (first launch), show welcome state in sidebar: "Select a database to get started"

---

### Wave 3: Polish

#### Task 3.1 — Toolbar button actions
**Traces:** D-03 (Toolbar actions), D-04
**Files:** `src/components/Toolbar.tsx`, `src/components/QueryWorkspace.tsx`
**Description:** Wire toolbar buttons to actual functionality.

**Steps:**
1. **New Query**: Call a prop `onNewQuery` passed from App → clears query in QueryWorkspace
2. **Execute**: Call `onExecute` prop → triggers the same execution flow as clicking Execute in QueryWorkspace
3. **Import**: Show native file picker via Tauri dialog API (`@tauri-apps/plugin-dialog`) — stub: just toast "Import: select a .sql or .csv file"
4. **Export**: Show save dialog — stub: toast "Export: select location"

#### Task 3.2 — Sidebar DB activation state
**Traces:** D-01, D-04
**Files:** `src/components/Sidebar.tsx`
**Description:** Polish sidebar UX: visual indication of active DB, loading state during connection.

**Steps:**
1. When clicking a DB → show loading spinner in sidebar item while connecting
2. On success → green dot indicator on active DB, update `isConnected` in App
3. On failure → show inline error in sidebar item: "Connection failed: [error]", offer Retry button
4. Active DB item should have `var(--color-accent)` left border accent
5. Add "Test Connection" button in edit modal to validate before saving

#### Task 3.3 — Final verification
**Traces:** All decisions
**Files:** All frontend files
**Description:** Verify all UI components render correctly, shortcuts work, no regressions.

**Steps:**
1. Run `npm run build` — verify production build succeeds
2. Run `npx tsc --noEmit` — verify TypeScript clean
3. Test all keyboard shortcuts
4. Verify sidebar shows connections and activates correctly
5. Verify toolbar buttons are enabled/disabled correctly
6. Verify header menus open and trigger correct actions
7. Verify sidebar toggle (View → Toggle Sidebar) works

---

## File Change Summary

| File | Changes |
|------|---------|
| `src/App.tsx` | Layout restructure: add Sidebar + Toolbar, state management, keyboard shortcuts |
| `src/components/Sidebar.tsx` | **NEW** — DB connection list, add/edit/delete, activation |
| `src/components/Toolbar.tsx` | **NEW** — Import/Export/New Query/Execute buttons |
| `src/components/TopBar.tsx` | Add File/View/Help dropdown menus |
| `src/index.css` | Add `.sidebar`, `.sidebar-header`, `.sidebar-item`, `.sidebar-item-active`, `.toolbar` CSS classes |
| `src/components/QueryWorkspace.tsx` | Accept `activeDbId` prop, toolbar integration |
| `src/components/MagicChat.tsx` | Accept `activeDbId` prop |
| `package.json` | Add `@radix-ui/react-dropdown-menu` if not already present (check deps) |

---

## D-XX Decision Trace

| D-XX | Decision | Traced In |
|------|----------|-----------|
| D-01 | Sidebar: show all saved DBs, add/edit/delete | 1.1, 1.2, 2.3, 3.2 |
| D-02 | Header Menus: File/View/Help with defined items | 1.1, 1.3 |
| D-03 | Toolbar: Import/Export/New Query always visible, Execute contextual | 1.1, 2.1, 2.2, 3.1 |
| D-04 | Acceptance Criteria | All tasks |
| D-05 | Constraints: React + Tauri + Tailwind only | All (no new frameworks) |

---

## Dependencies

- Task 1.1 must complete before 2.3 (sidebar needs to exist for integration)
- Task 1.2 can run independently
- Task 1.3 can run independently
- Tasks 2.1, 2.2 can run in parallel after 1.1
- Task 2.3 requires 1.1 and 1.2 complete
- Tasks 3.1, 3.2, 3.3 require all Wave 1 and Wave 2 complete
