# Phase 2 Discussion

## Decisions

D-01: Sidebar Scope — Show all saved DB connections, support add/edit/delete directly in sidebar
      Rationale: Centralizes connection management in a persistent UI element; users don't need a separate modal for routine tasks

D-02: Header Menus — File (New Connection, Import, Export, Settings, Exit), View (Toggle Sidebar, Zoom In, Zoom Out), Help (Documentation, About)
      Rationale: Standard desktop app conventions; covers all primary app-level actions users expect in a database client

D-03: Toolbar — Import, Export, New Query always visible; Execute contextual (disabled when no query); keyboard shortcuts for all actions
      Rationale: Frequently-used actions should be one click away; Execute is contextual to prevent accidental execution

D-04: Acceptance Criteria — Sidebar shows all saved DBs and click to activate; Header has File/View/Help menus; Toolbar below header has Import, Export, New Query, Execute button
      Rationale: Clear, testable criteria that match D-01 through D-03 scope

D-05: Constraints — No additional constraints beyond existing tech stack (React, Tauri, Tailwind)
      Rationale: Existing stack is sufficient; no new frameworks or libraries needed for this phase

## Open Questions
- None

## Out of Scope
- Connection testing (connection validation on click)
- Query editor improvements
- Result set visualization
- Multi-tab query support
