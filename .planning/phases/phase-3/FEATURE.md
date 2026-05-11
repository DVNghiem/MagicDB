# Feature: Remove duplicate Execute button from query editor footer

**Phase:** 3
**Created:** 2026-05-11T04:55:00Z
**Status:** defined

## Description

Remove the duplicate Execute button (`<button class="btn-primary">` with Play icon and Ctrl+Enter shortcut) that appears at the bottom-right of the SQL query editor area. The Execute action is already available in the toolbar above.

## Acceptance Criteria

1. The Execute button at the bottom-right of the query editor is removed from the UI
2. The Ctrl+Enter keyboard shortcut still triggers execution (handled by App.tsx `handleKeyDown`)
3. No other Execute buttons or functionality are affected
4. The toolbar Execute button continues to work as before

## Out of Scope

- Changes to toolbar Execute button
- Changes to keyboard shortcut handling
- Changes to query execution logic
