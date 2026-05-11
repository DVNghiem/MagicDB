# UX Specification: Phase 2 — Sidebar + Toolbar + Header Menu

## 1. Sidebar

### Dimensions & Position

| Property | Value |
|---|---|
| Default width | 240px (represented as `defaultSize={15}` in PanelGroup) |
| Minimum width | 180px (`minSize={11}`) |
| Maximum width | 400px (`maxSize={25}`) |
| Position | Fixed left, full content height, inside horizontal PanelGroup |
| Background | `var(--color-bg-secondary)` |
| Right border | `1px solid var(--color-border)` |
| Padding | 12px horizontal, 8px vertical |
| Overflow | `auto` with custom scrollbar matching Midnight Studio |

### Sidebar Header

- Height: 40px, bottom border `1px solid var(--color-border)`, margin bottom 8px
- Left: Section label "CONNECTIONS" in 11px uppercase, `var(--color-text-muted)`, letter-spacing 0.5px, weight 600
- Right: `+` (Plus) icon button, 28×28px, ghost style, tooltip "Add Connection (Ctrl+Shift+N)"

### Sidebar Item (per connection)

**Layout:** Horizontal flex, align center, 36px height, 6px border-radius

**Always visible:**
- Database type icon (16×16 Lucide icon): `Database` for generic, `PostgrestLogo` for Postgres, etc. — color `var(--color-text-secondary)`
- Connection name: 13px, weight 500, `var(--color-text-primary)`, truncate with ellipsis at 1 line
- Status dot: 6px circle, positioned right of name with 6px gap

**Status dot colors:**
- Connected (green): `#22c55e` (accent green)
- Disconnected: `var(--color-text-muted)`
- Connecting: `var(--color-accent)` with `pulse` animation

**On hover (always visible, no click needed):**
- Background: `var(--color-bg-hover)` — defined as `rgba(255,255,255,0.04)`
- Edit button (Pencil icon, 16×16) appears at far right with 4px gap from status dot
- Delete button (Trash2 icon, 16×16, color red `#ef4444`) appears right of edit
- Buttons: 24×24px hit target, icon 14×14

**Active state (`.sidebar-item-active`):**
- Background: `rgba(124, 92, 252, 0.08)` — subtle purple tint
- Left border: 3px solid `var(--color-accent)` (purple), rounded left corners
- Status dot: filled with `#22c55e` (always connected when active)
- Name: color `var(--color-text-primary)` (no change)

**Loading/Connecting state:**
- Status dot: pulse animation
- Name suffix: " (connecting...)" in 12px italic `var(--color-text-muted)`
- Item not clickable (cursor: default, pointer-events: none)

**Edit/Delete on active item:**
- Edit/delete buttons still appear on hover (same as non-active)

### Add Connection Form (inline in sidebar)

When `+` is clicked, a form slides down below the header (not replacing the list):

- Motion div, `animate={{ height: 'auto', opacity: 1 }}` with `springs.layoutSpring`
- Fields: "Connection Name" (input, 100% width), "Database URL" (input, 100% width, monospace font for PostgreSQL connection strings)
- Two buttons: "Test Connection" (ghost, small), "Save" (primary, small)
- Cancel via Escape key or clicking outside
- On save success: form collapses, new item animates into list with `scaleIn`

### Empty State

- Centered vertically in sidebar body (flex center, column)
- Icon: `Database` at 32px, color `var(--color-text-muted)`
- Primary text: "No connections yet" — 13px, weight 600, `var(--color-text-primary)`
- Secondary text: "Click + to add one" — 12px, `var(--color-text-muted)`
- A subtle upward arrow SVG pointing to the `+` button

### Sidebar Show/Hide Animation

- Sidebar panel wrapped in `<motion.div animate={{ width: isVisible ? 240 : 0 }}>`
- Uses `springs.layoutSpring` (stiffness 500, damping 35)
- When width → 0, overflow hidden so content doesn't bleed out during animation
- Duration: ~300ms spring

### CSS Classes

```
.sidebar            → container, full height, bg-secondary, border-right
.sidebar-header     → 40px, flex between, border-bottom, padding-x
.sidebar-list       → flex column, gap 2px, overflow auto
.sidebar-item       → 36px, flex row, align center, 6px radius, hover bg
.sidebar-item-active → purple tint bg + left accent border
.sidebar-item-loading → non-clickable, pulse dot
.sidebar-empty      → flex column center, gap 8px, muted text
.sidebar-add-form   → mt-8, animate height, inputs stacked, gap 8px
```

---

## 2. Toolbar

### Dimensions & Position

| Property | Value |
|---|---|
| Height | 44px |
| Position | Sticky top (below TopBar), full width |
| Background | `var(--color-bg-secondary)` |
| Bottom border | `1px solid var(--color-border)` |
| Padding | 0 16px horizontal |
| Z-index | Above content, below TopBar |

### Button Layout

**Arrangement:** Left-aligned with logical groupings:

```
[Import] [Export]  |  [New Query]  [▶ Execute]
     GROUP 1            GROUP 2    PRIMARY ACTION
```

- Group 1: Import + Export (data movement) — separated by 4px gap
- Divider: 1px × 20px vertical line, `var(--color-border)`, margin 4px 8px
- Group 2: New Query + Execute — separated by 8px gap
- Execute is visually separated as the primary action

**Button specs:**

| Button | Icon | Label | Shortcut | Style |
|---|---|---|---|---|
| Import | `Download` (Lucide) | "Import" | `Ctrl+I` | `.btn-ghost` |
| Export | `Upload` (Lucide) | "Export" | `Ctrl+S` | `.btn-ghost` |
| New Query | `FilePlus` (Lucide) | "New Query" | `Ctrl+N` | `.btn-ghost` |
| Execute | `Play` (Lucide) | "Execute" | `Ctrl+Enter` | `.btn-primary` |

**Button internals:**
- Icon + label horizontal, icon left
- Icon size: 16×16
- Label: 13px, weight 500
- Gap icon→label: 6px
- Padding: 8px 12px per button
- Each button wrapped in motion.div with `whileHover={{ scale: 1.02 }}` and `whileTap={{ scale: 0.97 }}`

**Execute button disabled state:**
- Background: `var(--color-bg-tertiary)` (darker bg)
- Text + icon: `var(--color-text-muted)`
- Cursor: `not-allowed`
- No hover animation
- Shortcut badge hidden

### Keyboard Shortcut Badges

Each button shows a small badge (not a tooltip) with the shortcut:

- Position: Right edge of button, vertically centered
- Style: 24×16px pill, `var(--color-bg-tertiary)`, 11px monospace font, `var(--color-text-muted)`
- Example: `⌃⏎` for Ctrl+Enter (Mac shows ⌃, Windows shows ^)
- Badge only visible when:
  - Button is enabled
  - Platform detection (show ⌃ for Mac, ^ for Windows/Linux)
- On Execute disabled: badge hidden entirely (not shown as muted)

### Toolbar CSS

```
.toolbar               → 44px, flex row, align center, bg-secondary, border-bottom
.toolbar-group         → flex row, align center, gap 4px or 8px
.toolbar-divider      → 1px × 20px, border-right color, mx-8
.toolbar-btn          → motion.div wrapper for each button
.toolbar-btn-shortcut → 24×16px pill badge, monospace, muted
```

---

## 3. Header Menu (TopBar)

### Position in TopBar Layout

```
┌──────────────────────────────────────────────────────────┐
│ [Logo+Title] [File] [View] [Help]   [Query|Chat tabs]  [⚙][─][□][✕] │
└──────────────────────────────────────────────────────────┘
         ←———— 3 × 60px menus  —————→        ←— tabs —→     ←— right zone —→
```

- Menu buttons: Left of tab container, 8px gap from logo group
- Tabs: centered (already centered in existing code)
- Window controls: far right (unchanged)

### Menu Trigger Button

- Style: `.btn-ghost` text button, 13px weight 500, no icon
- Text: "File", "View", "Help"
- Dropdown icon: small `ChevronDown` (12×12) to the right of text, color `var(--color-text-muted)`
- Gap: 4px between label and chevron
- On hover: background `var(--color-bg-hover)`, text `var(--color-text-primary)`
- When menu open: accent underline (2px, `var(--color-accent)`) at bottom, background `var(--color-bg-hover)`

### Dropdown Style (Radix)

- Background: `var(--color-bg-elevated)` or `rgba(20, 20, 28, 0.95)` (glass panel with stronger blur)
- Border: `1px solid var(--color-border)`
- Border-radius: 8px
- Box-shadow: `0 8px 32px rgba(0,0,0,0.4)` (deep shadow for elevation)
- Min-width: 180px
- Padding: 4px
- Animation: `scaleIn` from top + fade, 150ms, `springs.buttonPress`

### Menu Items

Each item:
- Height: 32px
- Padding: 0 12px
- 8px gap from left icon area
- Label: 13px, weight 400, `var(--color-text-primary)`
- Shortcut (right-aligned): 12px monospace, `var(--color-text-muted)`

**Item states:**
- Default: transparent bg
- Hover: `var(--color-bg-hover)` + text `var(--color-text-primary)`
- Disabled: text `var(--color-text-muted)`, cursor not-allowed
- Destructive (Delete): hover bg `rgba(239, 68, 68, 0.1)`, text `#ef4444`

**Separator items:** `1px solid var(--color-border)`, margin 4px 0

### Menu Structure

**File menu:**
1. New Connection — `Ctrl+Shift+N` — (icon: `PlusCircle`)
2. Import — `Ctrl+I` — (icon: `Download`)
3. Export — `Ctrl+S` — (icon: `Upload`)
4. ─ (separator)
5. Settings — (icon: `Settings`)
6. ─ (separator)
7. Exit — (icon: `X`) — calls `appWindow.close()`

**View menu:**
1. Toggle Sidebar — `Ctrl+B` — checkmark when visible
2. ─ (separator)
3. Zoom In — `Ctrl+=` — (icon: `ZoomIn`)
4. Zoom Out — `Ctrl+-` — (icon: `ZoomOut`)
5. Reset Zoom — `Ctrl+0` — (icon: `Minimize2`)

**Help menu:**
1. Documentation — (icon: `BookOpen`)
2. Keyboard Shortcuts — `Ctrl+/` — (icon: `Keyboard`)
3. ─ (separator)
4. About MagicDB — (icon: `Sparkles`)

**Implementation notes:**
- View → Toggle Sidebar: Radix `Menu.CheckboxItem` with `checked={sidebarVisible}`
- File → Settings: fires `onSettingsClick` prop (same as existing settings button)
- File → Exit: imports `appWindow` from `@tauri-apps/api/window`

---

## 4. Layout Integration

### App.tsx New Structure

```
App (100vh × 100vw, flex column)
├── TopBar (52px) — modified: menus left of tabs
├── motion.div (flex: 1, overflow: hidden)
│   └── PanelGroup (orientation: horizontal)
│       ├── Panel (defaultSize=15, minSize=0, collapsible) → Sidebar
│       │   └── Sidebar component
│       ├── Separator (resizable, 3px, vertical)
│       └── Panel (flex: 1) → content area
│           └── Toolbar (44px, sticky top)
│           └── QueryWorkspace / MagicChat (scrollable)
```

**Sidebar collapsible behavior:**
- `collapsible=true` on the sidebar Panel
- When sidebar width → 0 (via View menu), Panel collapses to 0 width
- Animation: Framer Motion `animate={{ width: isVisible ? defaultWidth : 0 }}` wrapped in motion.div
- When hidden, the Sidebar panel takes 0 space AND the next separator becomes non-interactive

### Toolbar sticky behavior

- Toolbar is `position: sticky; top: 0` within the right panel's scroll container
- Or: Toolbar is `position: fixed` with `top: 52px` (TopBar height), `width: [right panel width]`
- **Decision:** Toolbar is fixed within the right panel bounds, not viewport fixed. It moves with the panel resize.
- Implementation: `position: sticky; top: 0; z-index: 10` on the toolbar div

### Resize Handle Between Sidebar and Content

- Uses the existing `Separator` from `react-resizable-panels`
- Same 3px width, `col-resize` cursor
- Same hover/active accent color change (per existing CSS)
- Disabled state when sidebar is collapsed (width = 0) — `cursor: default`, no accent on hover

### View → Toggle Sidebar Flow

1. User clicks "View" menu → "Toggle Sidebar"
2. `sidebarVisible` state in App.tsx toggles
3. Sidebar `motion.div` width animates from 240px → 0 (or reverse)
4. `checked` state of the checkbox item updates
5. The PanelGroup reacts: sidebar panel width = 0
6. Separator becomes non-interactive (disabled class)

---

## 5. Component States Summary

### Sidebar States

| State | Trigger | Visual |
|---|---|---|
| Default | Normal | Connection list, hover reveals edit/delete |
| Empty | 0 connections | Centered icon + text + arrow to + |
| Loading item | Connecting | Pulse dot, "connecting..." suffix, non-clickable |
| Active | `activeDbId` match | Purple tint bg, accent left border, green dot |
| Add form open | + clicked | Inline form slides down below header |
| Collapsed | View → Toggle Sidebar | Width 0, hidden |

### Toolbar Button States

| State | Trigger | Visual |
|---|---|---|
| Default | Enabled | Ghost style, hover scale 1.02 |
| Hover | Mouse over | Scale 1.02, slight brightness increase |
| Active/pressed | Mouse down | Scale 0.97 |
| Disabled | No query (Execute only) | Muted bg/text, no pointer, no shortcut badge |
| Execute ready | Query present | Primary gradient, subtle glow/pulse |

### Menu Trigger States

| State | Visual |
|---|---|
| Default | Ghost text, chevron muted |
| Hover | Bg hover, text primary, chevron primary |
| Open | Accent underline, bg hover, chevron rotated 180° |

### Menu Item States

| State | Visual |
|---|---|
| Default | Transparent, text primary |
| Hover | Bg hover, text primary |
| Disabled | Text muted, no hover bg |
| Destructive | Red bg tint on hover, red text |
| Checked (Toggle Sidebar) | Checkmark icon visible left of label |

---

## 6. Animation Strategy

### Sidebar Animations

| Animation | Trigger | Details |
|---|---|---|
| Show/hide | View → Toggle Sidebar | `motion.div width: 0 ↔ 240px`, `springs.layoutSpring` (~300ms) |
| Item stagger | Initial list load | Each item: `opacity 0→1, x: -8→0`, stagger 40ms per item |
| Item hover | Mouse enter | `scale 1→1.01`, 100ms ease-out |
| Add form | + button click | `height: 0→auto, opacity: 0→1`, `springs.layoutSpring` |
| Delete item | Delete click | `opacity: 1→0, scale: 1→0.95`, 150ms, then remove from DOM |

### Toolbar Animations

| Animation | Trigger | Details |
|---|---|---|
| Button hover | Mouse enter | `whileHover: { scale: 1.02 }`, `whileTap: { scale: 0.97 }` |
| Button press | Mouse down | Immediate scale 0.97 |
| Execute ready pulse | Query enters state | One-time `scale: 1→1.05→1` pulse on Execute button |

### Menu Animations

| Animation | Trigger | Details |
|---|---|---|
| Dropdown open | Menu trigger click | `scaleIn` from `origin-top-left`, opacity 0→1, 150ms |
| Dropdown close | Click outside / Escape | Opacity 1→0, scale 1→0.95, 100ms |
| Item stagger | Menu opens | Items stagger 20ms each, `opacity 0→1, y: -4→0` |
| Checkmark appear | Toggle Sidebar checked | `scaleIn` on checkmark, 100ms |

### TopBar Tab Indicator

- Unchanged — existing `layoutId="activeTabIndicator"` with `whileHover` already implemented

### Existing Animations to Preserve

- Tab switch underline spring (`layoutId` shared layout)
- Window control hover backgrounds
- Settings modal backdrop + scaleIn
- All `springs.*` definitions in `src/lib/motion.ts`

---

## 7. Keyboard Shortcut System

### Shortcuts to Implement in Phase 2

| Shortcut | Action | Location |
|---|---|---|
| `Ctrl+Shift+N` | New Connection | App (global) — opens connection form |
| `Ctrl+I` | Import | Toolbar + File menu |
| `Ctrl+S` | Export | Toolbar + File menu |
| `Ctrl+N` | New Query | Toolbar + File menu |
| `Ctrl+Enter` | Execute Query | Toolbar (only when query present) |
| `Ctrl+B` | Toggle Sidebar | View menu |
| `Ctrl+=` | Zoom In | View menu |
| `Ctrl+-` | Zoom Out | View menu |
| `Ctrl+0` | Reset Zoom | View menu |

### Implementation

- Shortcuts registered via `useEffect` + `window.addEventListener('keydown', handler)` in App.tsx
- Only when no input/textarea is focused (skip on `e.target.tagName === 'TEXTAREA' || 'INPUT'`)
- `useHotkeys` from `@tauri-apps/plugin-global-shortcut` NOT needed — use native `keydown`
- Prevent default for toolbar shortcuts (`e.preventDefault()`)
- Menu item shortcuts are displayed but NOT implemented via menu — only via keyboard global listener

---

## 8. Accessibility Notes

- All interactive elements have `aria-label` or visible text
- Dropdown menus: `role="menu"`, items `role="menuitem"`, `aria-haspopup="menu"`
- Sidebar list: `role="listbox"` with `aria-label="Database connections"`
- Toolbar: `role="toolbar"`, `aria-label="Query actions"`
- Focus trap in modals (ConnectionModal, SettingsScreen)
- Escape closes any open dropdown/modal
- `aria-disabled` on Execute button when disabled
- Color is not the only indicator — active state uses border + bg + dot all together
- Keyboard navigation: Tab through sidebar items, Enter to select, Arrow keys within menus
