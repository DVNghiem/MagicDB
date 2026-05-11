# Design Discovery — Phase 6 Triple-Panel Horizontal Layout

**Phase:** 6
**Artifact:** DESIGN-DISCOVERY
**Status:** complete

---

## 1. Current Layout Structure

### Full-tree height (TopBar → Toolbar → content):
```
TopBar (52px, fixed)
Toolbar (44px, fixed)
motion.div (flex:1, flexDirection:"column")
  Group orientation="horizontal"        ← outer horizontal shell
    Sidebar (240px, animated, collapsible)
    Separator (3px, col-resize)
    div (flex:1, flexDirection:"column") ← right content
      Toolbar                           ← already seen above; this is a duplicate comment
      Group orientation="vertical"      ← VERTICAL split inside right content
        Panel defaultSize=60, minSize=35   ← QueryWorkspace (60%)
        Separator (3px, row-resize)
        Panel defaultSize=40, minSize=25   ← MagicChat (40%)
```

### Current hierarchy (flattened):
```
TopBar (fixed, 52px)
└── Toolbar (fixed, 44px)
└── Sidebar | Separator | RightContent
                              └── Toolbar (repeated — noted in code as comment)
                              └── Group (vertical)
                                  ├── Panel (QueryWorkspace, 60%)
                                  └── Panel (MagicChat, 40%)
```

### Current panel library usage:
- `Group orientation="horizontal"` — outer shell wrapping Sidebar + right content
- `Group orientation="vertical"` — vertical split inside right content
- `Separator` — resize handles between Sidebar and right content (col-resize), and between QueryWorkspace and MagicChat (row-resize)

---

## 2. What Needs to Change

### Structural change:
The **inner vertical `Group`** (lines 457–491) must be replaced with a **horizontal `Group`** so QueryWorkspace and MagicChat sit left-to-right instead of top-to-bottom.

**Before (vertical split — Query top, MagicChat bottom):**
```tsx
<Group orientation="vertical">
  <Panel defaultSize={60} minSize={35}><QueryWorkspace /></Panel>
  <Separator height={3} cursor="row-resize" />
  <Panel defaultSize={40} minSize={25}><MagicChat /></Panel>
</Group>
```

**After (horizontal split — Query left, MagicChat right):**
```tsx
<Group orientation="horizontal">
  <Panel defaultSize={50} minSize={35}><QueryWorkspace /></Panel>
  <Separator width={3} cursor="col-resize" />
  <Panel defaultSize={50} minSize={35}><MagicChat /></Panel>
</Group>
```

### Changes per component/file:

| File | What changes |
|------|-------------|
| `App.tsx` | Replace inner `Group orientation="vertical"` + `Separator` + panels with `Group orientation="horizontal"` + `Separator width={3}` + panels; remove duplicate Toolbar comment |
| `QueryWorkspace.tsx` | No structural changes needed; component is already full-height-flex |
| `MagicChat.tsx` | Remove `borderLeft` style (line 175) since it will no longer be the leftmost panel; add `borderLeft` back conditionally or via CSS override if needed for visual separation from QueryWorkspace |

### CSS / border changes needed:
- The `Separator` between QueryWorkspace and MagicChat will now be a **vertical** resize handle (`width={3}`, `cursor="col-resize"`)
- MagicChat currently has `borderLeft: "1px solid var(--color-border)"` — this creates a double border (Separator 3px + borderLeft 1px). **Remove** `borderLeft` from MagicChat's root div.
- MagicChat already has `borderBottom: "1px solid var(--color-border)"` on its header (line 186) — this remains fine as a header separator within the panel.

---

## 3. Potential Issues

### Issue 1: MagicChat borderLeft double-rendering
**Risk:** Medium
**Detail:** MagicChat's root div has `borderLeft: "1px solid var(--color-border)"` (line 175). With a 3px Separator between panels, this creates a 4px visual gap (3px separator + 1px border). In the current vertical layout this borderLeft is not visible (MagicChat is at the bottom, not left edge).
**Resolution:** Remove `borderLeft` from MagicChat's root div. The 3px Separator is sufficient visual separation.

### Issue 2: TopBar / Toolbar duplication comment
**Risk:** Low (cosmetic)
**Detail:** The comment `/* Toolbar zone */` at line 440 precedes a Toolbar that is already rendered above the main content area. This appears to be a stray comment, not actual duplication. No action needed but worth noting for cleanup.
**Resolution:** No action — comment is harmless.

### Issue 3: Motion wrapper around right content
**Risk:** Low
**Detail:** The outer `motion.div` wraps the entire `Group orientation="horizontal"` which includes the Sidebar (when visible). This is fine — the motion wrapper handles opacity/translate entrance animation only.
**Resolution:** No action needed.

### Issue 4: Toolbar state in right content
**Risk:** None
**Detail:** The Toolbar inside the right content div (lines 441–453) is the **only** Toolbar rendered. It is NOT duplicated — the comment above it (`/* Toolbar zone */`) refers to this single Toolbar. The outer TopBar is the title bar with window controls; the Toolbar (at lines 441–453) is the query action toolbar.
**Resolution:** No action needed.

### Issue 5: MagicChat full-height assumption
**Risk:** Low
**Detail:** MagicChat uses `height: "100%"` on its root div and `flexDirection: "column"` — this will work correctly when it becomes a horizontal panel child since the Panel component from react-resizable-panels should pass full height to its child.
**Resolution:** No action needed; verify with testing.

---

## 4. Default Size Strategy

Per FEATURE.md: "~40% QueryWorkspace, ~40% MagicChat". In practice, `defaultSize={50}` on both gives equal split (50/50), which is a sensible starting point. The resize handle lets users adjust. This avoids biasing either panel.

---

## 5. Sidebar Toggle Behavior

The sidebar toggle (Ctrl+B → `setShowSidebar(v) => !v`) animates Sidebar width between 240px and 0. The existing `Separator` between Sidebar and right content is already conditionally rendered inside `{showSidebar && ...}`. No changes needed to sidebar toggle logic.

When sidebar is hidden, the remaining space (QueryWorkspace + MagicChat) expands to fill the viewport width, split 50/50 by default.

---

## 6. Summary of Required Changes

| Location | Change |
|----------|--------|
| `App.tsx` lines 455–492 | Replace `Group orientation="vertical"` + `Separator` + panels with `Group orientation="horizontal"` + `Separator width={3}` cursor="col-resize" + same two Panel children |
| `MagicChat.tsx` line 175 | Remove `borderLeft: "1px solid var(--color-border)"` from root div |
| `App.tsx` line 440 | Optional: remove stray `/* Toolbar zone */` comment |
