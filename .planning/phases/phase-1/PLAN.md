# Plan: Phase 1 — UI/UX Optimization

**Phase:** 1
**Based on:** `.planning/phases/phase-1/DISCUSS.md` (9 decisions)
**Status:** Draft

---

## Overview

Modernize the MagicDB UI with a new visual design, smooth animations, streamlined API key setup, and proper window controls — all while keeping the Rust backend and existing architecture intact.

---

## Wave Structure

```
Wave 1 (Parallel) — Foundation
├── 1.1 Design tokens & CSS variables
├── 1.2 Animation system (framer-motion)
└── 1.3 Window management (min/max)

Wave 2 (Parallel) — UI Components
├── 2.1 TopBar redesign
├── 2.2 WelcomeModal redesign
├── 2.3 SettingsScreen UX (API key)
├── 2.4 QueryWorkspace UX improvements
└── 2.5 MagicChat UX improvements

Wave 3 — Polish
├── 3.1 Global polish (transitions, hover states)
└── 3.2 Final verification
```

---

## Tasks

### Wave 1: Foundation

#### Task 1.1 — Design tokens & CSS variables
**Traces:** D-02 (Visual Design), D-03 (Usability)
**Files:** `src/index.css`
**Description:** Define a cohesive design token system (colors, typography, spacing, shadows, radii). Replace hardcoded values with CSS custom properties. Establish a modern, clean visual language.

**Steps:**
1. Audit current `index.css` for hardcoded colors, spacing, font sizes
2. Define design tokens: `--color-primary`, `--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-text-muted`, `--radius-sm/md/lg`, `--shadow-sm/md/lg`, `--font-sans`, `--font-mono`
3. Replace all hardcoded values with token references
4. Add dark/light theme support via CSS variables (use `prefers-color-scheme` or a `[data-theme]` toggle)
5. Verify all components render correctly with new tokens

#### Task 1.2 — Animation system
**Traces:** D-05 (Animation)
**Files:** `src/index.css`, `src/components/*.tsx`
**Description:** Add framer-motion for React animation. Implement page transitions, stagger animations for list items, hover micro-interactions, and fade-in effects.

**Steps:**
1. Install `framer-motion` via npm
2. Add a `<motion.div>` wrapper in `App.tsx` for page-level transitions (fade + slide, 300ms)
3. Add stagger animations to list/table results in `QueryWorkspace.tsx`
4. Add hover scale + shadow lift to cards and buttons in all components
5. Add toast/notification entrance animations via `sonner` + framer-motion integration
6. Add modal/dialog scale-in animation in `WelcomeModal.tsx` and `SettingsScreen.tsx`

#### Task 1.3 — Window management (min/max)
**Traces:** D-06 (Window Management)
**Files:** `src/components/TopBar.tsx`, `src-tauri/tauri.conf.json`
**Description:** Add proper window controls (minimize, maximize/restore, close) to the TopBar. The Tauri window API enables programmatic window manipulation.

**Steps:**
1. Import `{ getCurrentWindow }` from `@tauri-apps/api/window` in `TopBar.tsx`
2. Add three icon buttons: minimize (─), maximize/restore (□/❐), close (✕)
3. Wire click handlers to `appWindow.minimize()`, `appWindow.toggleMaximize()`, `appWindow.close()`
4. Update `TopBar.tsx` to show correct maximize/restore icon based on window state (listen to `onResized` or check `isMaximized`)
5. In `tauri.conf.json`, set `decorations: true` (keep native frame) OR set `decorations: false` for custom title bar (if custom frame desired — user can decide)
6. Make TopBar draggable for window movement if using custom decorations

---

### Wave 2: UI Components

#### Task 2.1 — TopBar redesign
**Traces:** D-02 (Visual Design), D-03 (Usability), D-05 (Animation), D-06 (Window)
**Files:** `src/components/TopBar.tsx`
**Description:** Redesign the TopBar with the new visual language — cleaner background, better spacing, refined window controls, and subtle hover animations.

**Steps:**
1. Restyle `TopBar.tsx` using new CSS tokens (background, border, shadow)
2. Add hover state animations to window control buttons (scale 1.05, opacity change)
3. Refine typography and icon sizing
4. Add smooth focus-visible ring using CSS tokens
5. Verify drag-to-move works (if using custom decorations)

#### Task 2.2 — WelcomeModal redesign
**Traces:** D-02 (Visual Design), D-03 (Usability), D-05 (Animation)
**Files:** `src/components/WelcomeModal.tsx`
**Description:** Beautify the welcome modal with better layout, typography hierarchy, and smooth entrance animation.

**Steps:**
1. Restyle `WelcomeModal.tsx` with new color tokens, better typography hierarchy
2. Add scale-in + fade entrance animation (framer-motion)
3. Improve the "Get Started" CTA button styling
4. Add subtle background blur/dimmer effect
5. Ensure it dismisses cleanly with fade-out animation

#### Task 2.3 — SettingsScreen UX (API key setup)
**Traces:** D-04 (API Key Setup), D-02 (Visual Design), D-03 (Usability)
**Files:** `src/components/SettingsScreen.tsx`
**Description:** Streamline the settings screen to make API key input intuitive and frictionless.

**Steps:**
1. Restyle `SettingsScreen.tsx` with new design tokens
2. Improve form layout — better grouping, clearer labels, inline validation
3. Add a "Test Connection" button with loading state + success/error animation
4. Add masked input for API key (show last 4 chars only, toggle visibility)
5. Add tooltip/help text for each field (provider selection, API key purpose)
6. Add save animation (checkmark pulse on successful save)
7. Persist settings via existing `@tauri-apps/plugin-store` (no backend change)

#### Task 2.4 — QueryWorkspace UX improvements
**Traces:** D-02 (Visual Design), D-03 (Usability), D-05 (Animation)
**Files:** `src/components/QueryWorkspace.tsx`
**Description:** Polish the query workspace — better SQL editor styling, improved results table, loading states, and empty states.

**Steps:**
1. Restyle `QueryWorkspace.tsx` with new color tokens
2. Improve SQL editor visual (background, font, line numbers if applicable)
3. Add skeleton/loading animation while query is executing
4. Improve results table: alternating rows, better header styling, hover highlight
5. Add "no results" empty state with friendly illustration/text
6. Add stagger animation when results rows load
7. Improve error state display (inline, styled, not just red text)

#### Task 2.5 — MagicChat UX improvements
**Traces:** D-02 (Visual Design), D-03 (Usability), D-05 (Animation)
**Files:** `src/components/MagicChat.tsx`
**Description:** Beautify the AI chat interface with better message bubbles, smooth scroll, typing indicator, and entrance animations.

**Steps:**
1. Restyle `MagicChat.tsx` with new color tokens
2. Redesign message bubbles: user vs assistant distinction, better spacing
3. Add typing indicator animation (3 bouncing dots) while waiting for LLM response
4. Add stagger animation for chat message list on new messages
5. Add smooth auto-scroll to bottom on new message
6. Improve input field styling and send button
7. Add subtle entrance animation for new messages (slide-up + fade)

---

### Wave 3: Polish

#### Task 3.1 — Global polish
**Traces:** D-02 (Visual Design), D-03 (Usability), D-05 (Animation)
**Files:** All component files, `src/index.css`
**Description:** Ensure all components have consistent hover states, focus rings, transitions, and a cohesive feel.

**Steps:**
1. Audit all components for consistent button/input/hover/focus styles
2. Add `transition: all 200ms ease` to interactive elements
3. Ensure consistent border-radius across all cards, buttons, inputs
4. Add `focus-visible` ring styling using CSS tokens
5. Add `cursor: pointer` to all interactive elements
6. Check for and fix any jarring layout shifts during load
7. Add subtle backdrop blur to floating elements (modals, dropdowns)

#### Task 3.2 — Final verification
**Traces:** All decisions
**Files:** All frontend files
**Description:** Verify all UI components render correctly, animations are smooth, window controls work, and no regressions.

**Steps:**
1. Run `npm run tauri dev` — verify all UI components load
2. Test window min/max/close buttons
3. Verify API key input and save flow works
4. Run a test query — verify results display with animations
5. Test MagicChat — verify messages animate in
6. Verify WelcomeModal displays on first launch
7. Run `npm run build` — verify production build succeeds
8. Check browser console for errors

---

## File Change Summary

| File | Changes |
|------|---------|
| `package.json` | Add `framer-motion` dependency |
| `src/index.css` | Design tokens, CSS variables, global styles |
| `src/components/TopBar.tsx` | Redesign + window controls |
| `src/components/WelcomeModal.tsx` | Redesign + animations |
| `src/components/SettingsScreen.tsx` | UX improvements + API key flow |
| `src/components/QueryWorkspace.tsx` | UX polish + animations |
| `src/components/MagicChat.tsx` | UX polish + animations |
| `src-tauri/tauri.conf.json` | Window decorations config (if custom title bar) |

---

## D-XX Decision Trace

| D-XX | Decision | Traced In |
|------|----------|-----------|
| D-01 | Scope: UI/UX Optimization | All tasks |
| D-02 | Visual Design: New beautiful UI | 1.1, 2.1–2.5, 3.1 |
| D-03 | Usability: Easy to use | 1.1, 2.1–2.5, 3.1 |
| D-04 | API Key Setup: Easy | 2.3 |
| D-05 | Animation: Smooth | 1.2, 2.1–2.5, 3.1 |
| D-06 | Window: Min/Max controls | 1.3, 2.1 |
| D-07 | Constraints: Keep existing stack | All (no backend changes) |
| D-08 | Risks: No blockers | All |
| D-09 | Out of Scope: Backend, DB, LLM | All (frontend only) |

---

## Dependencies

- Task 1.1 must complete before 2.1–2.5 (design tokens needed)
- Task 1.2 must complete before 2.1–2.5 (animation system needed)
- Task 1.3 can run independently
- Task 2.1–2.5 can run in parallel (after 1.1, 1.2)
- Task 3.1, 3.2 require all Wave 1 and Wave 2 tasks complete
