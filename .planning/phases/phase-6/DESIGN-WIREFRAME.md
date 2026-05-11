# Wireframe — Phase 6 Triple-Panel Horizontal Layout

**Phase:** 6
**Artifact:** DESIGN-WIREFRAME
**Status:** complete

---

## Full Layout Wireframe (Top to Bottom)

```
┌─────────────────────────────────────────────────────────────────────┐
│ TopBar (52px fixed height)                                         │
│ [App Title]                    [−][□][×] (window controls)         │
├─────────────────────────────────────────────────────────────────────┤
│ Toolbar (44px fixed height)                                         │
│ [New Query] [Execute ▶] [Import] [Export]          [Settings ⚙]     │
├────────────┬────────────────────────────┬──────────────────────────┤
│ Sidebar   │  Separator                  │  Separator               │
│ (240px)   │  (3px, col-resize)         │  (3px, col-resize)       │
│            │                            │                           │
│ [Toggle    │  QueryWorkspace             │  MagicChat               │
│  ◀]        │  (flex: 1, default 50%)    │  (flex: 1, default 50%)  │
│            │                            │                           │
│ Database   │  ┌──────────────────────┐  │  ┌──────────────────────┐ │
│ Connections│  │ SQL Editor           │  │  │ MagicChat        [🗑] │ │
│            │  │                      │  │  │                      │ │
│  ▸ mysql- │  │ [textarea]           │  │  │ [messages...]        │ │
│    prod   │  │                      │  │  │                      │ │
│            │  └──────────────────────┘  │  │                      │ │
│  ▸ postgres│  ┌──────────────────────┐  │  │                      │ │
│    staging │  │ Results Table        │  │  │                      │ │
│            │  │ col1 │ col2 │ col3   │  │  │                      │ │
│            │  │ val1 │ val2 │ val3   │  │  └──────────────────────┘ │
│            │  └──────────────────────┘  │  ┌──────────────────────┐ │
│            │                            │  │ [input]    [Send ➤] │ │
│            │                            │  └──────────────────────┘ │
└────────────┴────────────────────────────┴──────────────────────────┘
                           ↕ (entire right area scrolls vertically)
```

**Note:** The right content area (QueryWorkspace + MagicChat) scrolls vertically as a unit. The sidebar scrolls independently.

---

## Detailed Panel Boundary Wireframe

```
Sidebar (240px) │ Sep (3px) │ QueryWorkspace (50%) │ Sep (3px) │ MagicChat (50%)
─────────────────┼───────────┼──────────────────────┼───────────┼─────────────────────
                 │           │                      │           │
[Connection      │ col-resize│ [SQL Editor header]   │ col-resize│ [MagicChat header]
 list +          │           │                      │           │
 status          │           │ [textarea]           │           │ [messages area]
 indicators      │           │                      │           │ (flex: 1, overflow)
                 │           │ [Results / Empty]    │           │ (auto-scroll)
                 │           │                      │           │
                 │           │                      │           │ [input + Send]
                 │           │                      │           │
```

---

## Current (Vertical Split) vs Target (Horizontal Split) Comparison

```
CURRENT (vertical):              TARGET (horizontal):

┌─────────────────────────────┐  ┌───────────┬───────────────────┬───────────────┐
│ TopBar + Toolbar            │  │ TopBar + Toolbar                   │          │
├─────────┬───────────────────┤  ├───────────┼───────────────────┼───────────────┤
│ Sidebar │ QueryWorkspace    │  │ Sidebar   │ QueryWorkspace    │ MagicChat     │
│         │ (60%)            │  │ (240px)   │ (50%)            │ (50%)        │
│         ├───────────────────┤  │           │                   │               │
│         │ MagicChat (40%)  │  │           │                   │               │
└─────────┴───────────────────┘  └───────────┴───────────────────┴───────────────┘
```

---

## Separator Details

```
Vertical Separator (col-resize) — between panels:
┌─┐
│ │  ← 3px wide, full panel height
│ │
│ │
│ │
└─┘
  cursor: col-resize

Horizontal Separator (row-resize) — REMOVED (no longer used between Query and Chat)
```
