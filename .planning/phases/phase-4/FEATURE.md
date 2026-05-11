# Feature: Window controls fix and fullscreen startup

**Phase:** 4
**Created:** 2026-05-11T12:02:00Z
**Status:** defined

## Description

Fix two window-related issues in MagicDB's Tauri desktop app:
1. Window controls (minimize, close) in the custom title bar are not working on Windows
2. The app should start in fullscreen/maximized mode on launch

## Acceptance Criteria

1. Window minimize button (`─□✕` bar in TopBar) triggers Tauri minimize — works on Windows
2. Window close button (`─□✕` bar in TopBar) triggers Tauri close — works on Windows
3. App opens in maximized/fullscreen state on startup
4. No regressions to existing functionality

## Out of Scope

- Changes to the query execution or database connection logic
- Changes to the sidebar, toolbar, or chat functionality
