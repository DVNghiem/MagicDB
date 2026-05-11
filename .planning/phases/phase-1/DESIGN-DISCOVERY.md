# Design Discovery: MagicDB Phase 1

## Current UI Inventory

### TopBar
- **Layout/Structure:** 52px fixed height, horizontally distributed: logo+name (left), status badges (center), settings button (right)
- **Color Usage:** `var(--color-bg-secondary)` background, `var(--color-border)` bottom border, accent gradient on logo (linear-gradient with `--color-accent`)
- **Typography:** App name at 15px/700, badges use `.badge` component class
- **Spacing:** 20px horizontal padding, 10px gap between elements
- **Interactive Elements:** Settings button uses `.btn-ghost`, hover state via CSS class; badges are static display-only
- **Animation:** None — static component
- **Window Behavior:** `WebkitAppRegion: drag` on left+center divs, `no-drag` on right (settings); but `decorations: true` in tauri.conf.json means native controls are shown, making custom drag regions unnecessary
- **Pain Points:**
  - Custom drag regions conflict with native window decorations (which are enabled)
  - Heavy use of inline styles instead of CSS classes
  - No min/max/close buttons — relies entirely on native OS chrome

### WelcomeModal
- **Layout/Structure:** Fixed full-screen overlay (zIndex: 60), centered 480px wide card
- **Color Usage:** `var(--color-bg-secondary)` card, `var(--color-bg-tertiary)` feature rows, `var(--color-border-subtle)` feature borders, `var(--color-accent-soft)` icon backgrounds
- **Typography:** Heading 28px/800, feature titles 13px/600, descriptions 11px
- **Spacing:** 40px padding on card, 24px margin bottom for logo, 32px margin bottom for features
- **Interactive Elements:** "Get Started" button uses `.btn-primary` with ArrowRight icon; no close/escape functionality
- **Animation:** `fade-in` class (opacity + translateY, 0.3s)
- **Pain Points:**
  - No close button or escape key handling — user must click "Get Started"
  - Backdrop blur 12px vs SettingsScreen 8px — inconsistent blur intensity
  - Heavy inline styles (no CSS class usage)
  - No keyboard navigation (Tab order, Enter to submit)

### SettingsScreen
- **Layout/Structure:** Fixed full-screen overlay (zIndex: 50), centered 560px wide card, max-height 85vh with overflow scroll
- **Color Usage:** Two sections distinguished by icon color (Zap/accent for AI, Database/success for DB); `var(--color-bg-secondary)` card background
- **Typography:** Section headers 14px/600, labels 12px/secondary color, inputs 13px
- **Spacing:** 24px padding in content, 20px header padding, 28px margin between sections
- **Interactive Elements:** Select dropdowns, password toggle (eye icon), test/connect buttons, save button; all use existing CSS classes (`.btn-primary`, `.btn-secondary`, `.input-field`, `.select-field`)
- **Animation:** `fade-in` on the modal and on test result/error message boxes; spin animation on Loader2
- **Pain Points:**
  - **No save confirmation** — after clicking Save, no visual feedback that config was saved (just closes)
  - Save button disabled when `!apiKey` but no indication of what's missing
  - The save button closes the modal even on error — user loses their input
  - Missing loading state while saving (button shows spinner but no guard against double-save)
  - Error doesn't prevent closing if user manages to dismiss
  - Backdrop blur 8px vs WelcomeModal 12px — inconsistent
  - API key input could use paste-from-clipboard button

### QueryWorkspace
- **Layout/Structure:** Left 60% panel (via react-resizable-panels), 20px padding, vertical stack: header → editor → error/loading → results
- **Color Usage:** `var(--color-accent)` for Execute button and header icon, `var(--color-bg-primary)` textarea background, `var(--color-bg-tertiary)` table header, `var(--color-bg-hover)` row hover
- **Typography:** SQL textarea uses monospace font (JetBrains Mono/Fira Code), 12.5px; results table 12.5px; column headers 11px uppercase
- **Spacing:** 20px panel padding, 12px gap between sections, 8px header margin bottom
- **Interactive Elements:** Execute button (`.btn-primary`), copy button (`.btn-ghost` with CheckCircle feedback), filter input (`.input-field`), CSV export (`.btn-secondary`), table column sort (click on th)
- **Animation:** `fade-in` on results, `skeleton` shimmer on loading, `spin` on Loader2; row hover uses JS `onMouseEnter/onMouseLeave` (not CSS)
- **Pain Points:**
  - Row hover effect uses inline JS handlers — should be CSS `:hover`
  - Execute button overlaps the textarea (absolute positioned) — could obscure content
  - Filter input is very narrow (150px) — hard to read filter text
  - No keyboard shortcut indicator on the Execute button
  - The textarea placeholder wraps awkwardly (`\n` in placeholder)
  - Results table has no zebra striping — hard to read across rows

### MagicChat
- **Layout/Structure:** Right 40% panel (via react-resizable-panels), vertical stack: header (14px padding) → messages (16px padding, flex grow) → input (12px padding border-top)
- **Color Usage:** `var(--color-bg-primary)` background, `var(--color-chat-user)` (#1e293b) user message bg, `var(--color-chat-assistant)` (#1a1040) assistant bg, accent gradient on assistant avatar
- **Typography:** Message text 13px, example prompts in empty state 11px
- **Spacing:** 16px message area padding, 12px gap between messages, input gap 8px
- **Interactive Elements:** Send button (`.btn-primary`), clear button (`.btn-ghost`), input field (`.input-field`), Enter to send (without Shift)
- **Animation:** `fade-in` on messages, `spin` on loading indicator; messagesEndRef auto-scrolls with smooth behavior
- **Pain Points:**
  - Empty state example text is hard-coded in JSX — changing language would require code changes
  - Input placeholder is static text — no dynamic guidance based on connection state
  - No "thinking" indicator beyond a spinner — could show a more descriptive state
  - The SQL block inside assistant messages uses inline background color — not using any CSS class
  - No copy button on the SQL code block in chat messages

### index.css
- **Design System Established:** Dark theme with comprehensive CSS custom properties covering background colors (5 levels), border colors (2), text colors (3), accent purple (#7c5cfc), status colors (success/error/warning with soft variants)
- **Typography:** Inter font family, base 14px, line-height 1.6
- **Button System:** Three variants (primary/secondary/ghost) with hover/active/disabled states
- **Form Inputs:** Consistent input-field and select-field classes with focus states
- **Animation:** Keyframes defined: slideIn, fadeIn, pulse, spin, shimmer (skeleton loading)
- **Component Classes:** glass-panel, badge (with 3 variants), card, toast (success/error), skeleton
- **Scrollbar:** Custom styled (6px width, accent color on hover)
- **Panel Resize:** Custom styles for react-resizable-panels (accent color on active drag)
- **Pain Points:**
  - No animation utilities for layout transitions (height/width changes)
  - No transition utilities for color changes (hover, focus)
  - No typography scale defined as CSS variables (sizes are hardcoded in JSX)
  - No spacing scale defined as CSS variables (values hardcoded in JSX)

## Window Configuration

**tauri.conf.json settings:**
- `decorations: true` — native OS window chrome (title bar, min/max/close buttons) is **enabled**
- `width: 1440`, `height: 900` — default window size
- `minWidth: 900`, `minHeight: 600` — minimum window size
- `center: true` — centered on screen at launch
- No `transparent: true` — standard opaque window
- No `shadow` configuration

**Conflict identified:** TopBar.tsx uses `WebkitAppRegion: drag` which is for custom (frameless) window title bars. Since decorations are enabled, these drag regions serve no purpose and could interfere with native OS window dragging behavior.

## Key Pain Points

1. **No window controls customization** — native OS decorations are used, no custom min/max/close buttons. Phase 1 goal mentions "Window min/max controls" but with `decorations: true`, these are purely OS-native with no way to customize style or add custom behavior.

2. **Inconsistent modal blur values** — WelcomeModal uses 12px backdrop blur, SettingsScreen uses 8px. Same pattern, different values with no explanation.

3. **Save provides no confirmation** — SettingsScreen saves but gives no visual confirmation beyond closing. User can't tell if save succeeded or failed without watching the console.

4. **Heavy inline style usage** — Nearly every component uses inline `style={{}}` props instead of the existing CSS component classes. This makes consistent theming difficult and bloats component code.

5. **Row hover in QueryWorkspace uses JS event handlers** — `onMouseEnter`/`onMouseLeave` inline handlers instead of CSS `:hover` pseudo-class. This is inefficient and harder to maintain.

## Design Opportunities

1. **Custom window chrome** — Change `decorations: false` in tauri.conf.json to enable custom title bar with MagicDB branding, custom window controls, and proper drag regions. This enables the "Window min/max controls" phase goal.

2. **Animation system upgrade** — Add framer-motion (listed as "to be added" in stack) for layout animations, spring-based transitions, and gesture-driven interactions. The CSS animations are adequate but basic.

3. **CSS variable spacing and typography scale** — Define `--spacing-xs/sm/md/lg/xl` and `--text-xs/sm/md/lg` as CSS variables to replace hardcoded values in JSX.

4. **Component class consolidation** — Migrate inline styles to use existing CSS classes (`.card`, `.badge`, `.btn-*`) more consistently. Create new classes only when existing ones don't fit.

5. **Feedback microinteractions** — Add toast notifications for save success/failure, button press feedback (scale down slightly), and focus-visible states for keyboard navigation accessibility.
