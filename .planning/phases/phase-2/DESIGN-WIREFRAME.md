# Design Wireframe: Phase 2 — Sidebar + Toolbar + Header Menu

## 1. Full App Shell Layout

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  TopBar (52px)                                                                    │
│  [◉ MagicDB] [File▾] [View▾] [Help▾]        [Query] [Chat]        [⚙] [─] [□] [✕]│
│   ←—————— 3×60px menus ——————→   ←—— tab toggle ——→   ←— right zone ————————→   │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  Toolbar (44px)                                                                   │
│  [↓ Import] [↑ Export]  │  [+ New Query]  [▶ Execute]                             │
│   ←———— GROUP 1 ————→       ←———— GROUP 2 ——————→                                   │
├──────────────────┬──────────────────────────────────────────────────────────────────┤
│                  │                                                                   │
│  Sidebar         │  Main Content Area                                               │
│  (240px default) │                                                                   │
│                  │  ┌─────────────────────────┬────────────────────┐                │
│  CONNECTIONS     │  │   QueryWorkspace        │    MagicChat       │                │
│  ─────────────   │  │   (60% default)         │    (40% default)   │                │
│  [+ item]        │  │                        │                    │                │
│  [+ item]        │  │                        │                    │                │
│  [+ item]        │  │                        │                    │                │
│                  │  │                        │                    │                │
│                  │  └─────────────────────────┴────────────────────┘                │
│                  │                        ↑                                          │
│                  │               Resizable Separator (3px)                          │
└──────────────────┴──────────────────────────────────────────────────────────────────┘
                                     ↑
                              Resizable Separator (3px)
```

**Viewport minimum:** 900px × 600px

---

## 2. Sidebar Layout (Internal)

```
┌──────────────────────────────────────┐  ← 240px wide
│  CONNECTIONS                    [+]  │  ← 40px header, 1px bottom border
│  ───────────────────────────────────  │
│                                      │
│  🗄  My Postgres    ●              ✏️🗑 │  ← 36px item height
│  ───────────────────────────────────  │
│                                      │
│  🗄  Dev SQLite     ●              ✏️🗑 │  ← active item has purple tint
│  ▌                                     ← 3px accent left border
│  ───────────────────────────────────  │
│                                      │
│  🗄  Test DB         ◌              ✏️🗑 │  ← connecting state (pulse dot)
│     (connecting...)                    │
│  ───────────────────────────────────  │
│                                      │
│         ┌──────────────────────┐      │  ← Add form (slides down)
│         │ Connection Name      │      │
│         │ [________________]  │      │
│         │ Database URL         │      │
│         │ [________________]  │      │
│         │ [Test] [Save]       │      │
│         └──────────────────────┘      │
│                                      │
└──────────────────────────────────────┘
      ↑ scrollable overflow
```

### Sidebar Item Detail (per connection)

```
┌─────────────────────────────────────────────────────────┐
│ 🗄  ConnectionNameHere    ●                          ✏️🗑 │
│  ↑       ↑                  ↑                      ↑    │
│  16px   ellipsis at       status dot           edit  delete
│  icon    1 line           (6px)               (24×24 each)
└─────────────────────────────────────────────────────────┘
  ↑ padding: 0 12px
```

### Empty State

```
┌──────────────────────────────────────┐
│  CONNECTIONS                    [+]  │
│  ───────────────────────────────────  │
│                                      │
│              🗄                       │
│                                      │
│      No connections yet               │
│      Click + to add one              │
│           ↑                          │
│         arrow to +                   │
└──────────────────────────────────────┘
```

### Sidebar Dimensions Summary

| Element | Value |
|---------|-------|
| Sidebar width | 240px default, 180px min, 400px max |
| Sidebar height | 100% of content area (flex: 1) |
| Header height | 40px |
| Header bottom border | 1px `var(--color-border)` |
| Header padding | 0 12px |
| Section label | 11px uppercase, weight 600, `var(--color-text-muted)`, letter-spacing 0.5px |
| Plus button | 28×28px, ghost style |
| Item height | 36px |
| Item padding | 0 12px |
| Item border-radius | 6px |
| Item icon | 16×16 |
| Status dot | 6px circle |
| Edit/Delete buttons | 24×24px hit target, 14×14 icon, appear on hover |
| Add form padding | 12px |
| Add form gap between fields | 8px |
| Add form button gap | 8px |

---

## 3. Toolbar Layout (Internal)

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  [↓ Import    ⌃I]  [↑ Export   ⌃S]  │  [+ New Query  ⌃N]  [▶ Execute  ⌃⏎]    │
│   ←—— GROUP 1 ——→                      ←—— GROUP 2 ——→                             │
│   4px gap      │  8px gap             ↑                                              │
│                │                     Execute is .btn-primary (gradient accent)         │
│                1px × 20px divider    others are .btn-ghost                           │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Button Internal Structure

```
┌──────────────────────────────┐
│  [icon] Label     [badge]   │  ← icon + label + shortcut badge
│   ↑      ↑           ↑      │
│  16px  6px gap    24×16px  │
└──────────────────────────────┘
  ↑ padding: 8px 12px
```

### Toolbar Dimensions Summary

| Element | Value |
|---------|-------|
| Toolbar height | 44px |
| Toolbar padding | 0 16px horizontal |
| Toolbar background | `var(--color-bg-secondary)` |
| Toolbar bottom border | 1px `var(--color-border)` |
| Button icon size | 16×16 |
| Button label | 13px, weight 500 |
| Icon → label gap | 6px |
| Button padding | 8px 12px |
| Group 1 internal gap | 4px |
| Group 1 ↔ Group 2 divider | 1px × 20px vertical line, margin 4px 8px |
| Group 2 internal gap | 8px |
| Shortcut badge | 24×16px pill, 11px monospace |

### Toolbar Button States

| State | Background | Text/Icon | Shortcut Badge |
|-------|-----------|-----------|----------------|
| Default (ghost) | transparent | `var(--color-text-primary)` | shown |
| Default (Execute) | gradient accent | white | shown |
| Hover | `var(--color-bg-hover)` | primary | shown |
| Pressed | scale 0.97 | — | hidden |
| Disabled (Execute) | `var(--color-bg-tertiary)` | `var(--color-text-muted)` | hidden |
| Disabled (others) | transparent | `var(--color-text-muted)` | hidden |

---

## 4. TopBar Layout Detail

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  ┌──────────────┐    ┌────┐  ┌────┐  ┌────┐  │  ┌─────┐  ┌─────┐  │  ┌───┐┌───┐┌───┐│
│  │ ◉ MagicDB    │    │File│  │View│  │Help│  │  │Query│  │Chat│  │  │ ⚙ ││ ─ ││ □ ││ ✕ ││
│  └──────────────┘    └────┘  └────┘  └────┘  │  └─────┘  └─────┘  │  └───┘└───┘└───┘│
│       ↑               ←————— 60px each —————→   ←— tabs —→          ↑          ↑     │
│     logo              dropdown menus             pill toggle       settings  window controls
│   28×28 icon         text + chevron                            40×52 each  40×52 each
│   + 15px title
│   + 8px gap
│   = ~120px left zone
│                              ↑                                              ↑
│                         8px from logo                                    far right
│                         Menu buttons gap: 8px
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Menu Button Internal Structure

```
┌─────────────────┐
│  File     ▾     │  ← 4px gap between label and chevron
│  ↑        ↑     │
│  label   12×12  │
│  13px     icon  │
└─────────────────┘
  ↑ padding: 6px 10px (same as .btn-ghost)
```

### Menu Dropdown Structure

```
┌─────────────────────────────────┐
│  🟢 New Connection    ⌃⇧N    │  ← 32px height, 12px left padding, 8px icon gap
│  📥 Import            ⌃I      │
│  📤 Export            ⌃S      │
│  ────────────────────────────  │  ← 1px separator
│  ⚙ Settings                   │
│  ────────────────────────────  │  ← 1px separator
│  ✕ Exit                       │
└─────────────────────────────────┘
  ↑ 4px padding, 8px border-radius, glass bg, deep shadow
  Min-width: 180px
```

### TopBar Dimensions Summary

| Element | Value |
|---------|-------|
| TopBar height | 52px |
| Logo+title zone | ~120px |
| Logo icon | 28×28 |
| Logo text | 15px, weight 700 |
| Menu button width | 60px |
| Menu button padding | 6px 10px |
| Menu button gap | 8px |
| Tab container gap | 8px |
| Tab pill padding | 4px |
| Tab text | 13px, weight 500 |
| Right zone (settings + window) | 160px |
| Settings button | 40×52px |
| Window controls | 40×52px each |

---

## 5. Component Hierarchy in App.tsx

```tsx
// === LAYOUT STRUCTURE ===
<div className="app-shell" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>

  {/* TopBar: Logo + Header Menus + Tabs + Window Controls */}
  <TopBar
    activeTab={activeTab}
    onTabChange={setActiveTab}
    onSettingsClick={() => setShowSettings(true)}
    sidebarVisible={sidebarVisible}
    onToggleSidebar={() => setSidebarVisible(v => !v)}
  />

  {/* Toolbar: Action buttons */}
  <Toolbar
    onNewQuery={handleNewQuery}
    onExecute={handleExecute}
    onImport={handleImport}
    onExport={handleExport}
    canExecute={query.trim().length > 0}
  />

  {/* Main content area: Sidebar + Resizable panels */}
  <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

    {/* Sidebar: Connection list */}
    <motion.div
      animate={{ width: sidebarVisible ? SIDEBAR_WIDTH : 0 }}
      transition={{ ...springs.layoutSpring, overflow: 'hidden' }}
      style={{ overflow: 'hidden' }}
    >
      <Sidebar
        connections={connections}
        activeDbId={activeDbId}
        onSelect={handleSelectConnection}
        onAdd={handleAddConnection}
        onEdit={handleEditConnection}
        onDelete={handleDeleteConnection}
      />
    </motion.div>

    {/* Horizontal resize separator */}
    <div
      data-panel-group-direction="horizontal"
      data-panel-group="sidebar-main"
      data-resize-handle-enabled={sidebarVisible}
      style={{
        width: 3,
        background: 'var(--color-border)',
        cursor: sidebarVisible ? 'col-resize' : 'default',
        flexShrink: 0,
        transition: 'background 0.15s ease',
      }}
    />

    {/* Main content: Toolbar + QueryWorkspace + MagicChat */}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Sticky toolbar is already outside, above this div */}
      {/* QueryWorkspace / MagicChat split */}
      <PanelGroup direction="vertical">
        <Panel defaultSize={60} minSize={35}>
          <QueryWorkspace />
        </Panel>
        <Separator />
        <Panel defaultSize={40} minSize={25}>
          <MagicChat />
        </Panel>
      </PanelGroup>
    </div>
  </div>
</div>
```

### PanelGroup Structure (Full)

```tsx
<PanelGroup direction="horizontal">
  {/* Sidebar Panel — collapsible */}
  <Panel
    id="sidebar"
    defaultSize={15}
    minSize={sidebarVisible ? 11 : 0}
    maxSize={25}
    collapsible={true}
  >
    <Sidebar ... />
  </Panel>

  <Separator />

  {/* Main Content Panel */}
  <Panel id="main" flexGrow={1}>
    <Toolbar ... />
    <PanelGroup direction="vertical">
      <Panel id="query" defaultSize={60} minSize={35}>
        <QueryWorkspace />
      </Panel>
      <Separator />
      <Panel id="chat" defaultSize={40} minSize={25}>
        <MagicChat />
      </Panel>
    </PanelGroup>
  </Panel>
</PanelGroup>
```

---

## 6. Responsive Behavior

### Window Size Constraints

| Breakpoint | Behavior |
|------------|----------|
| Min width | 900px (window will not shrink below this) |
| Min height | 600px |
| Sidebar auto-collapse | Below 1100px: sidebar collapses to 0, separator becomes non-interactive |
| Toolbar at narrow width | Buttons shrink: icon-only below 1000px, shortcut badges hide below 1100px |

### Responsive Breakdown

```
≥1100px:  Full layout
           [Sidebar 240px] [Separator 3px] [QueryWorkspace 60%] [Separator 3px] [MagicChat 40%]
           [Toolbar: full buttons with shortcut badges]

1000-1099px: Toolbar shortcut badges hidden
             Sidebar still visible (≥1100px)
             Full buttons (icon + label)

900-999px:  Toolbar buttons: icon + label (no badge)
            Sidebar still visible but min 180px enforced
            Below 1000px: sidebar can still be resized down to 180px min

<900px:     Not allowed — window minimum enforced at 900px
```

### Toolbar Responsive States

```
≥1100px:  [↓ Import ⌃I]  [↑ Export ⌃S]  │  [+ New Query ⌃N]  [▶ Execute ⌃⏎]

1000-1099px: [↓ Import]  [↑ Export]  │  [+ New Query]  [▶ Execute]
              (shortcut badges hidden)

900-999px:   [↓]  [↑]  │  [+]  [▶]  (icon only, tooltip on hover)
              Minimum viable: icon-only mode
```

### Sidebar Collapse Animation

```
Collapsed state (sidebarVisible = false):
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  [Logo] [File▾] [View▾] [Help▾]        [Query] [Chat]        [⚙] [─] [□] [✕]  │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  [↓ Import] [↑ Export]  │  [+ New Query]  [▶ Execute]                                │
├─────────────────────────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│ │ QueryWorkspace 60%  │  MagicChat 40%                                           │ │
│ │                     │                                                          │ │
│ │                     │                                                          │ │
│ └─────────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────────┘
  ↑
  Sidebar width = 0px (no gap, separator non-interactive)
```

### Vertical PanelGroup (Query ↔ Chat)

```
┌─────────────────────────┐
│  QueryWorkspace (60%)    │  ← min 35%
│                         │
│─────────────────────────│  ← 3px separator, row-resize cursor
│  MagicChat (40%)        │  ← min 25%
│                         │
└─────────────────────────┘
```

---

## 7. Z-Index Stacking Order

```
TopBar (z: 100)
  ↓
Toolbar (z: 50)
  ↓
Sidebar (z: 40)
  ↓
Separator (z: 30)
  ↓
Main content panels (z: 1)
  ↓
Dropdown menus (z: 200) ← above everything
  ↓
Modal overlay (z: 300)
  ↓
Toast notifications (z: 400)
```

---

## 8. Exact Pixel Map

```
┌─────────────────────────────────────────────────────────────────────────┐
│ TOPBAR = 52px                                                           │
├─────────────────────────────────────────────────────────────────────────┤
│ TOOLBAR = 44px                                                          │
├────────────┬────────────────────────────────────────────────────────────┤
│            │                                                             │
│  SIDEBAR   │  MAIN CONTENT (flex: 1)                                   │
│  240px     │                                                             │
│            │  ┌─────────────────────┬─────────────────────┐           │
│  ────────  │  │ QueryWorkspace      │ MagicChat            │           │
│  CONNECTIONS│  │ (Panel, flexGrow)   │ (Panel, flexGrow)   │           │
│  ────────  │  │                     │                     │           │
│  item      │  │                     │                     │           │
│  item      │  │                     │                     │           │
│  item      │  │                     │                     │           │
│            │  │─────────────────────│                     │           │
│            │  │ [Separator 3px]     │                     │           │
│            │  │                     │                     │           │
│            │  └─────────────────────┴─────────────────────┘           │
│            │                                                             │
└────────────┴────────────────────────────────────────────────────────────┘
             ↑ 3px separator between sidebar and main content
```

---

## 9. File Change Summary

| File | Change |
|------|--------|
| `App.tsx` | Add Sidebar + Toolbar state, restructure PanelGroup to 3-panel horizontal layout |
| `TopBar.tsx` | Add File/View/Help dropdown menus (Radix), accept `sidebarVisible` + `onToggleSidebar` props |
| `Toolbar.tsx` | New file: 44px bar with Import/Export/New Query/Execute buttons |
| `Sidebar.tsx` | New file: connection list with add/edit/delete form |
| `index.css` | Add `.sidebar*`, `.toolbar*`, `.topbar-menu*` CSS classes |

---

*Wireframe generated from DESIGN-DISCOVERY.md and DESIGN-UX.md*
