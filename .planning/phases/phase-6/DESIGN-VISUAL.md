# Visual System Notes — Phase 6 Triple-Panel Horizontal Layout

**Phase:** 6
**Artifact:** DESIGN-VISUAL
**Status:** complete

---

## 1. CSS / Class Changes Required

### MagicChat root div (MagicChat.tsx line 175)

**Before:**
```tsx
<div
  style={{
    height: "100%",
    display: "flex",
    flexDirection: "column",
    background: "var(--color-bg-primary)",
    borderLeft: "1px solid var(--color-border)",  // ← REMOVE THIS
  }}
>
```

**After:**
```tsx
<div
  style={{
    height: "100%",
    display: "flex",
    flexDirection: "column",
    background: "var(--color-bg-primary)",
    // borderLeft removed — 3px Separator provides visual separation
  }}
>
```

**Reason:** The 3px Separator between QueryWorkspace and MagicChat already provides sufficient visual separation. The `borderLeft: "1px solid"` was a vestigial style from a previous layout iteration — in the vertical split it was never visible as a left-border (MagicChat was at the bottom). Adding it alongside a 3px separator creates a 4px visual gap which is too wide.

---

## 2. New Separator (between QueryWorkspace and MagicChat)

**App.tsx — replacing the row-resize Separator with col-resize:**

**Before (lines 471–479):**
```tsx
<Separator
  style={{
    height: 3,                         // ← horizontal dimension (thickness)
    background: "var(--color-border)",
    cursor: "row-resize",              // ← row-resize (for top/bottom panels)
    transition: "background 0.15s ease",
  }}
/>
```

**After:**
```tsx
<Separator
  style={{
    width: 3,                          // ← vertical dimension (thickness)
    background: "var(--color-border)",
    cursor: "col-resize",               // ← col-resize (for left/right panels)
    transition: "background 0.15s ease",
    flexShrink: 0,
  }}
/>
```

**Properties explained:**
- `width: 3` — 3px wide (same as existing sidebar separator)
- `cursor: "col-resize"` — indicates left/right draggable
- `transition: "background 0.15s ease"` — hover highlight transition (same pattern as existing separators)
- `flexShrink: 0` — prevents separator from being compressed during layout calculations

---

## 3. Separator Hover State

The existing sidebar separator (lines 421–424) already has a hover transition pattern:
```tsx
style={{
  width: 3,
  background: "var(--color-border)",
  cursor: "col-resize",
  transition: "background 0.15s ease",  // transitions on hover
  flexShrink: 0,
}}
```

Apply the same pattern to the new inner separator. A future enhancement could add an `:hover` pseudo-style to brighten the separator color, but this is out of scope for Phase 6 — use the existing pattern as-is.

---

## 4. Panel Group Orientation Change (App.tsx)

**Before (lines 457–491):**
```tsx
<div style={{ flex: 1, overflow: "hidden" }}>
  <Group orientation="vertical" style={{ height: "100%" }}>
    <Panel defaultSize={60} minSize={35}>
      <QueryWorkspace ... />
    </Panel>
    <Separator height={3} cursor="row-resize" ... />
    <Panel defaultSize={40} minSize={25}>
      <MagicChat ... />
    </Panel>
  </Group>
</div>
```

**After:**
```tsx
<div style={{ flex: 1, overflow: "hidden" }}>
  <Group orientation="horizontal" style={{ height: "100%" }}>
    <Panel defaultSize={50} minSize={35}>
      <QueryWorkspace ... />
    </Panel>
    <Separator width={3} cursor="col-resize" ... />
    <Panel defaultSize={50} minSize={35}>
      <MagicChat ... />
    </Panel>
  </Group>
</div>
```

---

## 5. No Changes Required

The following are confirmed **not needing changes** for this phase:

| Component / Style | Reason no change needed |
|------------------|------------------------|
| `QueryWorkspace.tsx` | Full-height flex layout already compatible with horizontal panel parent |
| `MagicChat.tsx` header `borderBottom` | Internal header separator, unaffected by layout orientation |
| `MagicChat.tsx` input area `borderTop` | Internal input separator, unaffected by layout orientation |
| Sidebar `motion.div` animation | Sidebar toggle animation already works independently |
| `Group orientation="horizontal"` (outer shell, line 400) | Already horizontal — wraps Sidebar + right content |
| TopBar fixed positioning | 52px fixed, no layout changes |
| Toolbar fixed positioning | 44px fixed, no layout changes |
| `minSize={35}` / `maxSize={75}` on panels | Retained — prevents complete collapse |

---

## 6. Tailwind / CSS Variables Reference

| Variable | Used for |
|----------|----------|
| `var(--color-border)` | All separators |
| `var(--color-bg-primary)` | MagicChat background |
| `var(--color-bg-secondary)` | MagicChat input area background |
| `var(--color-bg-tertiary)` | QueryWorkspace textarea, results table header |
| `var(--color-accent)` | MagicChat sparkles icon, focus states |
| `var(--color-text-primary)` | Primary text |
| `var(--color-text-muted)` | Secondary/placeholder text |
| `var(--color-error)` | Error states |
| `var(--radius-lg)` | SQL editor border radius |
| `var(--radius-full)` | Connection badge pill border radius |
| `var(--font-mono)` | SQL editor monospace font |

No new CSS variables or Tailwind classes are introduced by this layout change.
