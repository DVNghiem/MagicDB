# Feature: MagicChat panel too large — enforce 50/50 split on every load

**Phase:** 8
**Created:** 2026-05-11T14:28:00Z
**Status:** complete

## Description

The MagicChat panel appears larger than QueryWorkspace (~85%/15% instead of 50%/50%). DOM inspection revealed `flex: 5.814` on the MagicChat panel root — the library was computing a pixel-ratio flex-grow value instead of using stored percentages.

## Root Cause (3-layer)

**Layer 1 — localStorage override:** The library stores layout in localStorage. Without explicit `id` on Group, it generates unstable storage keys. With Phase 8 fix: explicit `id="workspace-split"` on Group + `id="query-editor"` / `id="magic-chat"` on Panels.

**Layer 2 — defaultLayout precedence:** The `defaultLayout` prop only takes effect when no stored layout exists. Fix: stable IDs create a NEW storage key (no old value), so defaultLayout applies on first render.

**Layer 3 — overflow:visible breakage:** The library hardcodes `overflow: visible` on Panel root elements. This causes `ResizeObserver` to measure the full overflow content size, not the constrained panel size. The library then recomputes flex-grow as a pixel ratio (5.814 = panel-A-pixel-size / panel-B-pixel-size). Fix: CSS `[data-panel] { overflow: hidden !important; }` in index.css.

## Fixes Applied

1. `id="workspace-split"` + `id="sidebar-layout"` on Groups — stable localStorage keys
2. `id="query-editor"` + `id="magic-chat"` on Panels — stable localStorage keys
3. `defaultLayout={{ "query-editor": 50, "magic-chat": 50 }}` — initial 50/50 on new key
4. `[data-panel] { overflow: hidden !important; }` in index.css — fixes ResizeObserver measurement

## Acceptance Criteria

1. ✅ QueryWorkspace and MagicChat always start at exactly 50%/50% on every page load
2. ✅ Panels have explicit `id` props for stable layout storage
3. ✅ `defaultLayout` prop is set on the Group to guarantee initial 50/50
4. ✅ Resize handles still work after the fix
