# Visual System Definition: Phase 2 — Sidebar + Toolbar + Header Menu

## Overview

This document defines CSS class specifications for Phase 2 components using **only existing Midnight Studio tokens** from `src/index.css`. No new color, spacing, or shadow tokens are introduced.

Tokens referenced: `--color-*` (colors), `--text-*` (type scale), `--space-*` (spacing), `--radius-*` (border radius), `--shadow-*` (shadows), `--duration-*` (timing), `--ease-*` (easing), `--z-*` (z-index), `--font-*` (fonts).

---

## 1. Sidebar

### `.sidebar`

Container for the connection list panel.

```css
.sidebar {
  width: 240px;                    /* default width, animated to 0 on collapse */
  height: 100%;
  background: var(--color-bg-secondary);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;                /* clip content during width animation */
  flex-shrink: 0;
}
```

### `.sidebar-header`

Section header with "CONNECTIONS" label and add (+) button.

```css
.sidebar-header {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}
```

### `.sidebar-header-label`

Uppercase section label inside the header.

```css
.sidebar-header-label {
  font-size: var(--text-xs, 11px);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--color-text-muted);
}
```

### `.sidebar-add-btn`

The `+` icon button in the header. Reuses `.btn-ghost` structure; targeted via `.sidebar-header .btn-ghost`.

```css
.sidebar-header .btn-ghost {
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: var(--radius-md, 6px);
}
```

### `.sidebar-list`

Scrollable list container for sidebar items.

```css
.sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
```

### `.sidebar-item`

Individual connection row — 36px height, horizontal flex.

```css
.sidebar-item {
  height: 36px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-radius: var(--radius-md, 6px);
  cursor: pointer;
  position: relative;
  transition: background var(--duration-fast, 100ms) var(--ease-out, ease);
  gap: 8px;
}

.sidebar-item:hover {
  background: var(--color-bg-hover);
}

/* Icon */
.sidebar-item-icon {
  width: 16px;
  height: 16px;
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

/* Connection name — truncates to 1 line */
.sidebar-item-name {
  flex: 1;
  font-size: var(--text-sm, 12.5px);
  font-weight: 500;
  color: var(--color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
```

### `.sidebar-item-active`

Active/selected connection — purple tint background + accent left border.

```css
.sidebar-item-active {
  background: rgba(124, 92, 252, 0.08);
  border-left: 3px solid var(--color-accent);
  border-radius: var(--radius-md, 6px) 0 0 var(--radius-md, 6px);
}

.sidebar-item-active:hover {
  background: rgba(124, 92, 252, 0.12);
}

/* Ensure border-left doesn't cause visual glitch at top/bottom corners */
.sidebar-item-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--color-accent);
  border-radius: var(--radius-md, 6px) 0 0 var(--radius-md, 6px);
}
```

### `.sidebar-item-status`

Status indicator dot — 6px circle, positioned right of the name.

```css
.sidebar-item-status {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.sidebar-item-status--connected {
  background: #22c55e;   /* --color-success green — NOT a new token, hardcoded for status dot */
}

.sidebar-item-status--disconnected {
  background: var(--color-text-muted);
}

.sidebar-item-status--connecting {
  background: var(--color-accent);
  animation: pulse 1.5s ease-in-out infinite;
}
```

### `.sidebar-item-loading`

Connecting state — non-clickable, pulse dot, italic suffix.

```css
.sidebar-item-loading {
  cursor: default;
  pointer-events: none;
}

.sidebar-item-loading .sidebar-item-name {
  font-style: italic;
  color: var(--color-text-muted);
  font-size: var(--text-xs, 11px);
}
```

### `.sidebar-item-actions`

Edit/delete button group — appears on hover, right-aligned.

```css
.sidebar-item-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  opacity: 0;
  transition: opacity var(--duration-fast, 100ms) var(--ease-out, ease);
}

.sidebar-item:hover .sidebar-item-actions {
  opacity: 1;
}

.sidebar-item-action-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm, 4px);
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--color-text-muted);
  transition: all var(--duration-fast, 100ms) var(--ease-out, ease);
}

.sidebar-item-action-btn:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.sidebar-item-action-btn--delete:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}
```

### `.sidebar-empty`

Empty state — centered vertically in sidebar body.

```css
.sidebar-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px 16px;
  text-align: center;
}

.sidebar-empty-icon {
  width: 32px;
  height: 32px;
  color: var(--color-text-muted);
  margin-bottom: 4px;
}

.sidebar-empty-title {
  font-size: var(--text-sm, 12.5px);
  font-weight: 600;
  color: var(--color-text-primary);
}

.sidebar-empty-subtitle {
  font-size: var(--text-xs, 11px);
  color: var(--color-text-muted);
}
```

### `.sidebar-add-form`

Inline add/edit connection form — animates height via Framer Motion.

```css
.sidebar-add-form {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid var(--color-border);
  margin-top: 8px;
}

.sidebar-add-form .input-field {
  font-family: var(--font-mono, 'JetBrains Mono', monospace);
  font-size: var(--text-xs, 11px);
}

.sidebar-add-form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
```

---

## 2. Toolbar

### `.toolbar`

Action button bar — 44px height, sticky below TopBar.

```css
.toolbar {
  height: 44px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: var(--z-raised, 10);
  gap: 4px;
}
```

### `.toolbar-group`

Logical button cluster.

```css
.toolbar-group {
  display: flex;
  align-items: center;
  gap: 4px;
}
```

### `.toolbar-divider`

Vertical separator between button groups.

```css
.toolbar-divider {
  width: 1px;
  height: 20px;
  background: var(--color-border);
  margin: 0 8px;
  flex-shrink: 0;
}
```

### `.toolbar-btn`

Individual toolbar button wrapper (motion div with hover/tap animations).
The inner button element reuses `.btn-ghost` (for Import/Export/New) or `.btn-primary` (for Execute).

```css
.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

/* Icon + label inside the button */
.toolbar-btn-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.toolbar-btn-label {
  font-size: var(--text-sm, 12.5px);
  font-weight: 500;
  color: var(--color-text-primary);
}

/* Ghost buttons (Import, Export, New Query) — use .btn-ghost */
.toolbar-btn--ghost {
  /* inherits .btn-ghost styles */
  padding: 8px 12px;
}

/* Execute button — .btn-primary */
.toolbar-btn--primary {
  /* inherits .btn-primary styles */
  padding: 8px 16px;
}

/* Execute disabled state */
.toolbar-btn--primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* Execute disabled: hide shortcut badge */
.toolbar-btn--primary:disabled .toolbar-btn-shortcut {
  display: none;
}
```

### `.toolbar-btn-shortcut`

Keyboard shortcut badge pill — right side of button.

```css
.toolbar-btn-shortcut {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 16px;
  padding: 0 4px;
  background: var(--color-bg-tertiary);
  border-radius: var(--radius-sm, 4px);
  font-size: 10px;
  font-family: var(--font-mono, 'JetBrains Mono', monospace);
  color: var(--color-text-muted);
  letter-spacing: 0;
  line-height: 1;
  flex-shrink: 0;
}

/* Hide badge on disabled Execute */
:disabled .toolbar-btn-shortcut {
  display: none;
}
```

### `.toolbar-btn--execute-ready`

One-time pulse animation when query becomes available (applied once via Framer Motion `animate` prop, not CSS).

```css
/* Applied via motion.div className — not a persistent CSS state */
/* .toolbar-btn--execute-ready { animation: executeReadyPulse 0.4s var(--ease-spring); } */

/* Keyframe defined here for reference: */
@keyframes executeReadyPulse {
  0%   { transform: scale(1); }
  50%  { transform: scale(1.05); }
  100% { transform: scale(1); }
}
```

---

## 3. Header Menu (TopBar Dropdowns)

### `.header-menu-trigger`

Text button with chevron — replaces/adds to TopBar left zone.

```css
.header-menu-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  background: transparent;
  border: none;
  border-radius: var(--radius-md, 6px);
  color: var(--color-text-secondary);
  font-size: var(--text-sm, 12.5px);
  font-weight: 500;
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all var(--duration-fast, 100ms) var(--ease-out, ease);
  position: relative;
}

.header-menu-trigger:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

/* Accent underline when menu is open */
.header-menu-trigger[data-state="open"] {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.header-menu-trigger[data-state="open"]::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 16px);
  height: 2px;
  background: var(--color-accent);
  border-radius: var(--radius-full, 9999px);
}

.header-menu-trigger-icon {
  width: 12px;
  height: 12px;
  color: var(--color-text-muted);
  transition: transform var(--duration-normal, 150ms) var(--ease-out, ease);
}

.header-menu-trigger[data-state="open"] .header-menu-trigger-icon {
  transform: rotate(180deg);
}
```

### Radix Dropdown Content (`.header-menu-content`)

Dark glass styling for the dropdown panel itself — applied via Radix `content` prop className.

```css
.header-menu-content {
  min-width: 180px;
  background: rgba(20, 20, 28, 0.98);
  backdrop-filter: blur(24px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg, 8px);
  box-shadow: var(--shadow-xl);
  padding: 4px;
  z-index: var(--z-dropdown, 40);
  /* Radix overlay is z-index 50; content itself needs high z */
  position: relative;
  animation: scaleIn 0.15s var(--ease-spring);
  transform-origin: top center;
}

/* Radix side="bottom" align="start" — offset from trigger */
.header-menu-content[data-side="bottom"] {
  margin-top: 4px;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-4px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
```

### `.header-menu-item`

Individual menu item row.

```css
.header-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: var(--radius-sm, 4px);
  cursor: pointer;
  transition: all var(--duration-fast, 100ms) var(--ease-out, ease);
  color: var(--color-text-primary);
  font-size: var(--text-sm, 12.5px);
  font-weight: 400;
  font-family: var(--font-sans);
  outline: none;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
}

.header-menu-item:hover,
.header-menu-item[data-highlighted] {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.header-menu-item[data-disabled] {
  color: var(--color-text-muted);
  cursor: not-allowed;
  pointer-events: none;
}

/* Icon slot */
.header-menu-item-icon {
  width: 14px;
  height: 14px;
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

/* Label — takes available space */
.header-menu-item-label {
  flex: 1;
}

/* Shortcut — right-aligned, monospace, muted */
.header-menu-item-shortcut {
  font-size: 11px;
  font-family: var(--font-mono, 'JetBrains Mono', monospace);
  color: var(--color-text-muted);
  letter-spacing: 0;
}
```

### `.header-menu-item-destructive`

Delete/Exit items — red hover state.

```css
.header-menu-item-destructive:hover,
.header-menu-item-destructive[data-highlighted] {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.header-menu-item-destructive .header-menu-item-icon {
  color: #ef4444;
}
```

### `.header-menu-separator`

Divider between menu groups.

```css
.header-menu-separator {
  height: 1px;
  background: var(--color-border);
  margin: 4px 0;
}
```

### `.header-menu-item-check`

Checkmark for toggle items (View → Toggle Sidebar).

```css
.header-menu-item-check {
  width: 14px;
  height: 14px;
  color: var(--color-accent);
  flex-shrink: 0;
}
```

---

## 4. Connection Form (Inline in Sidebar)

Uses existing `.input-field` token. Additional specs:

### `.connection-input`

Reuses `.input-field` directly. Monospace variant for connection strings.

```css
.connection-input {
  /* inherits .input-field */
}

.connection-input--mono {
  /* inherits .input-field */
  font-family: var(--font-mono, 'JetBrains Mono', monospace);
  font-size: var(--text-xs, 11px);
}
```

---

## 5. Animation Tokens (Reference)

All animations use existing motion primitives from `src/lib/motion.ts` and CSS tokens:

| Animation | Token Used | Duration |
|-----------|-----------|----------|
| Sidebar show/hide | `springs.layoutSpring` | ~300ms spring |
| Sidebar item stagger | `opacity 0→1, x: -8→0`, 40ms stagger | 40ms per item |
| Toolbar button hover | `scale 1→1.02`, `whileTap: scale 0.97` | 100ms |
| Add form slide | `springs.layoutSpring` | ~300ms |
| Delete item | `opacity 1→0, scale 1→0.95` | 150ms |
| Menu dropdown | `scaleIn` + fade | 150ms |
| Menu item stagger | `opacity 0→1, y: -4→0`, 20ms stagger | 20ms per item |

---

## 6. Z-Index Map

| Layer | Value | Components |
|-------|-------|-----------|
| Base | `--z-base, 0` | Content |
| Raised | `--z-raised, 10` | Toolbar |
| Dropdown | `--z-dropdown, 40` | Radix overlay |
| TopBar | `--z-topbar, 40` | TopBar |
| Separator | 30 | Resize handles |
| Menu dropdown | 200 | Header menus (Radix portal) |
| Modal | `--z-modal, 50` | Settings, ConnectionModal |
| Toast | `--z-toast, 100` | Toast notifications |

---

## 7. Responsive Behavior Summary

| Viewport | Sidebar | Toolbar |
|----------|---------|---------|
| ≥1100px | Full 240px | Full with shortcut badges |
| 1000–1099px | Full 240px | Shortcut badges hidden |
| 900–999px | Min 180px | Icon + label only |
| <900px | Not allowed (enforced min) | Icon only |

---

## 8. Token Usage Summary

| Token | Used By | Purpose |
|-------|---------|---------|
| `--color-bg-secondary` | `.sidebar`, `.toolbar`, `.header-menu-content` | Primary background |
| `--color-bg-primary` | `.input-field` | Input backgrounds |
| `--color-bg-hover` | `.sidebar-item:hover`, `.toolbar-btn:hover`, `.header-menu-item:hover` | Hover states |
| `--color-bg-tertiary` | `.toolbar-btn-shortcut` | Shortcut badge bg |
| `--color-border` | `.sidebar`, `.toolbar`, `.header-menu-content`, separators | Borders |
| `--color-text-primary` | All text on dark backgrounds | Primary text |
| `--color-text-secondary` | Icons, muted labels | Secondary text |
| `--color-text-muted` | Labels, badges, shortcuts | Muted text |
| `--color-accent` | `.sidebar-item-active` border, active underline | Accent color |
| `--color-accent-soft` | Focus rings | Accent transparency |
| `--text-xs (11px)` | Shortcut badges, empty state, section labels | Extra small text |
| `--text-sm (12.5px)` | Item names, menu labels, button labels | Small text |
| `--radius-md (6px)` | Item border-radius, button border-radius | Medium radius |
| `--radius-lg (8px)` | Menu border-radius | Large radius |
| `--radius-sm (4px)` | Shortcut badge, item action buttons | Small radius |
| `--shadow-xl` | Menu dropdown | Deep elevation |
| `--shadow-lg` | Settings modal | Large elevation |
| `--duration-fast (100ms)` | Hover transitions | Fast |
| `--duration-normal (150ms)` | Menu open/close | Normal |
| `--duration-slower (300ms)` | Sidebar collapse | Slow |
| `--ease-spring` | Spring animations | Bouncy easing |
| `--font-mono` | Shortcut badges, connection inputs | Monospace |
| `--z-dropdown (40)` | Menu overlay | Dropdown elevation |
| `--z-raised (10)` | Toolbar | Raised elevation |

---

*End of file*
