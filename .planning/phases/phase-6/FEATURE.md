# Feature: Triple-panel horizontal layout — Sidebar | Query | MagicChat

**Phase:** 6
**Created:** 2026-05-11T13:20:00Z
**Status:** defined

## Description

Redesign the MagicDB layout so panels are arranged horizontally left-to-right:
```
[Sidebar: 240px] | [QueryWorkspace: flex-1] | [MagicChat: flex-1]
```

Instead of the current vertical split inside the right content area:
```
Current: [Sidebar] | [QueryWorkspace (60%) | MagicChat (40%)]
New:     [Sidebar] | [QueryWorkspace (flex-1)] | [MagicChat (flex-1)]
```

Both QueryWorkspace and MagicChat should be independently resizable via drag handles.

## Acceptance Criteria

1. Layout is left-to-right: Sidebar → QueryWorkspace → MagicChat
2. Both inner panels (QueryWorkspace and MagicChat) are resizable via drag handles
3. Default proportions: ~40% QueryWorkspace, ~40% MagicChat (left-to-right), sidebar fixed at 240px
4. Sidebar toggle (Ctrl+B) collapses/expands the sidebar
5. No functional regressions in QueryWorkspace or MagicChat
6. Window controls, toolbar, TopBar menus all work correctly

## Out of Scope

- Changes to query execution logic
- Changes to MagicChat LLM integration
- Changes to database connection flow
- Visual redesign of individual components (beyond layout)
