# UX Design — Phase 6 Triple-Panel Horizontal Layout

**Phase:** 6
**Artifact:** DESIGN-UX
**Status:** complete

---

## 1. Default Panel Sizes

| Panel | Default Size | Min Size | Max Size | Behavior |
|-------|-------------|----------|----------|----------|
| QueryWorkspace | 50 | 35 | 75 | Left of two inner panels |
| MagicChat | 50 | 35 | 75 | Right of two inner panels |
| Sidebar | 240 (fixed) | 0 (collapsed) | 240 (expanded) | Toggled via Ctrl+B |

**Rationale:** `defaultSize={50}` on both QueryWorkspace and MagicChat creates a neutral 50/50 split. Users can drag the handle to preference. Min of 35 ensures both panels remain usable even when the user最大化s one side. Max of 75 prevents either panel from completely collapsing the other.

---

## 2. Resize Handle Behavior

### Between QueryWorkspace and MagicChat (new vertical handle)

| Property | Value |
|----------|-------|
| Orientation | Vertical (divides left/right panels) |
| Width | 3px |
| Cursor | `col-resize` |
| Drag behavior | Smooth real-time resize during drag |
| Visual | `background: var(--color-border)`, no additional decoration |
| Hover state | `background` transitions to slightly lighter on hover (existing pattern on sidebar separator, lines 421–424) |
| Transition | `background 0.15s ease` on hover |

### Existing sidebar separator (unchanged)

The separator between Sidebar and the right content area already exists with `width: 3`, `cursor: "col-resize"`. No changes needed.

---

## 3. Sidebar Toggle

**Trigger:** Ctrl+B (existing keyboard shortcut) or clicking the toggle button in TopBar.

**Animation:** `motion.div animate={{ width: 240 }} transition={springs.layoutSpring}` — sidebar slides in/out with spring physics.

**Behavior when collapsed:**
- Sidebar width animates to 0, taking no horizontal space
- QueryWorkspace + MagicChat group expands to fill the full viewport width (minus the 3px sidebar separator if it remains visible — it is currently conditionally rendered with `{showSidebar &&}` so it disappears with the sidebar)
- Both inner panels split the available space 50/50 by default

**Behavior when expanded:**
- Sidebar appears at 240px fixed width
- QueryWorkspace + MagicChat group shrinks to fill remaining space
- Both inner panels retain their relative proportions during the transition

---

## 4. Keyboard Shortcuts

| Shortcut | Action | Scope |
|----------|--------|-------|
| Ctrl+B | Toggle sidebar | Global |
| Ctrl+Enter | Execute query | QueryWorkspace (SQL editor focused) |
| Ctrl+N | New query | Global (via Toolbar) |

No new keyboard shortcuts are introduced by this layout change.

---

## 5. Responsive / Edge-Case Behavior

### Minimum window width
Both QueryWorkspace and MagicChat have `minSize={35}` on their panels. This means at small window widths, each panel takes at least 35% of the horizontal space. Combined with the sidebar at 240px, the minimum supported viewport width is approximately 900px before panel usability degrades.

### When sidebar is collapsed and panels are heavily unbalanced
If a user maximizes one panel (e.g., QueryWorkspace at 75), the other (MagicChat at 25) is still above the 25% min. The min constraint prevents complete collapse.

### Overflow behavior within panels
- QueryWorkspace: Uses `overflow: hidden` on its container and internal scroll for results table. Textarea in SQL editor has `resize: vertical` for user-controlled height.
- MagicChat: Uses `overflow: auto` on messages container with auto-scroll to bottom on new messages.

---

## 6. Panel Z-Order / Stacking

Both QueryWorkspace and MagicChat are direct children of the same horizontal `Group`. There is no overlap — they are side-by-side. No z-index changes needed.

---

## 7. Visual Separation Between Panels

| Boundary | Treatment |
|----------|-----------|
| Sidebar ↔ QueryWorkspace | 3px `Separator` with `col-resize` cursor |
| QueryWorkspace ↔ MagicChat | 3px `Separator` with `col-resize` cursor (new) |
| MagicChat right edge | No border — natural viewport edge |

**Note:** MagicChat's existing `borderLeft: "1px solid var(--color-border)"` (line 175 of MagicChat.tsx) must be removed. The 3px Separator provides sufficient visual separation. Adding an extra 1px border creates a 4px visual gap (3px + 1px).

---

## 8. UX Design Principles Applied

1. **Consistency:** Resize handles use the same 3px width and `col-resize` cursor as the existing sidebar separator.
2. **Visibility:** Both panels are visible by default with equal weighting — no implicit bias toward one panel.
3. **Recovery:** Min/max constraints prevent accidental complete collapse of either panel.
4. **Predictability:** The sidebar toggle is unchanged — existing muscle memory preserved.
