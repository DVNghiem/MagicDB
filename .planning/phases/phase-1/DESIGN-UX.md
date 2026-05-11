# UX Planning: MagicDB Phase 1

## 1. UX Vision

MagicDB is a **premium developer tool** — a database IDE supercharged with AI assistance. The experience should feel like using Linear or Raycast: dark, sharp, and precise, with a subtle sense of depth and polish that makes every interaction feel intentional. It is powerful but never intimidating. Every surface communicates competence — the typography is crisp, animations are purposeful and swift (never flashy), and the layout respects the user's focus. The purple accent punctuates key actions without overwhelming the interface. The overall sensation: *"this tool was made by people who care about craft."*

---

## 2. Information Architecture

### App Entrypoints

```
First Launch
└── WelcomeModal (full-screen overlay, z:60)
    ├── Step 1: Brand intro + value props (non-dismissible — must complete)
    └── Step 2: Quick-setup form (DB type, optional API key, optional DB connection string)
        └── "Start Using MagicDB" CTA
            └── MagicChat (default landing — user immediately sees AI capability)

Returning User (DB configured + API key set)
└── Direct → MagicChat (or QueryWorkspace based on last-used preference stored in localStorage)

Returning User (DB configured, no API key)
└── Direct → QueryWorkspace (chat requires API key; workspace is immediately usable)

Returning User (no DB, no API key)
└── WelcomeModal re-shown on every launch until DB is configured
```

### Screen Map

| Screen | Purpose | Parent |
|--------|---------|--------|
| WelcomeModal | First-run onboarding + quick setup | Overlay |
| SettingsScreen | Full configuration (DB, API key, preferences) | Overlay (accessible from TopBar gear icon) |
| MagicChat | Natural language → SQL query | Main workspace (right panel) |
| QueryWorkspace | Write, execute, inspect SQL results | Main workspace (left panel) |

### Navigation

- **TopBar** holds nav tabs: `Query | Chat` — clicking switches which panel is primary (the other becomes secondary/minimized)
- **Settings** accessible via gear icon in TopBar (right side) — opens as overlay at z:50
- **WelcomeModal** is modal at z:60 — cannot be dismissed except by completing setup flow
- Keyboard shortcut `Cmd/Ctrl+,` opens Settings from anywhere

---

## 3. Interaction Patterns

### Window Behavior
- Custom window chrome (frameless) — `decorations: false` in tauri.conf.json
- TopBar acts as draggable title bar: `WebkitAppRegion: drag` on the title bar area only
- Window control buttons (minimize, maximize, close) are custom in the TopBar right slot
- Window controls do NOT use `WebkitAppRegion: drag` — they are interactive buttons
- Window is **not resizable by dragging the TopBar** — only via window edges

### Button Micro-interactions
- **Hover**: background shifts to hover variant, 150ms ease-out
- **Press**: scale(0.97) over 80ms ease-in, shadow reduces slightly
- **Disabled**: opacity 0.4, cursor not-allowed, no hover/press response
- **Primary button loading**: spinner replaces icon, button width locked (no layout shift), text changes to "Saving…"

### Toast Notifications
- Appear in **bottom-right corner**, stacked vertically with 8px gap
- Auto-dismiss after **3 seconds** for success/info; **5 seconds** for errors
- Errors are **persistent** until manually dismissed (click × or swipe)
- Toast slides in from right (translateX: 120% → 0) over 250ms spring (stiffness: 400, damping: 30)
- Max 3 toasts visible — older ones collapse/expire
- Types: success (green left border), error (red left border), info (purple left border)

### Settings Save Flow
1. User fills fields → Save button becomes enabled when required fields valid
2. User clicks Save → button enters loading state (spinner, "Saving…")
3. On success → toast "Settings saved" appears, modal closes after 400ms delay
4. On error → toast "Failed to save: [reason]" appears, modal stays open, fields preserved
5. Optimistic: do NOT close modal until server confirms — no risk of data loss

### Keyboard Navigation
- `Tab` cycles through all interactive elements in logical DOM order
- `Enter`/`Space` activates focused buttons/inputs
- `Escape` closes WelcomeModal? **No** — WelcomeModal is non-dismissible on first run
- `Escape` closes SettingsScreen → shows "Discard changes?" confirmation if dirty
- `Cmd/Ctrl + Enter` executes query in QueryWorkspace (from textarea focus)
- `Cmd/Ctrl + Enter` sends message in MagicChat (from input focus)
- `Cmd/Ctrl + K` opens command palette (future Phase 2)
- `Cmd/Ctrl + ,` opens Settings

### Copy Feedback
- Copying SQL result or code block → button briefly shows checkmark icon for 1500ms
- Button reverts to copy icon after 1500ms

---

## 4. Component UX Specs

### 4a. TopBar

**Layout (52px height, fixed):**
```
[◉ MagicDB logo + name] — [Query | Chat tabs] — [spacer] — [─ □ ✕ window controls]
```

- **Left**: MagicDB logo (18px icon) + wordmark "MagicDB" (15px/700 Inter)
- **Center**: `Query | Chat` tab switcher — pill-style toggle, selected tab has accent underline + filled background
- **Right**: Minimize (─), Maximize/Restore (□/❐), Close (✕) buttons
- **Entire TopBar** is the draggable region (WebkitAppRegion: drag) except the window control buttons and tab switcher (no-drag)
- **Window controls**: 40px × 52px touch targets, hover: subtle background tint, active: scale(0.95)
- **Maximize behavior**: toggles between windowed and maximized; icon changes from □ to ❐

### 4b. WelcomeModal

**Layout (480px wide card, centered):**

- **Step 1 — Brand Intro**:
  - MagicDB logo (large, centered, 48px)
  - Heading: "Welcome to MagicDB" (28px/800)
  - Subheading: "Your AI-powered database IDE" (14px, secondary text color)
  - 3 feature cards in a row: [Write SQL Faster] [Natural Language] [Instant Results]
  - "Get Started →" primary button at bottom (full width, 44px tall)

- **Step 2 — Quick Setup** (same card, animated transition):
  - Heading: "Let's get started" (22px/700)
  - Database type selector (icon + label radio group: PostgreSQL, MySQL, SQLite, Other)
  - DB connection string input (full width, monospace placeholder)
  - "Add API Key (optional)" collapsible section with arrow toggle
    - If expanded: OpenAI API key input with paste-from-clipboard button
  - "Start Using MagicDB →" primary button (full width)

- **Dismissal**: Cannot be dismissed except by completing Step 2
- **Backdrop**: blur(12px), rgba(0,0,0,0.6) — blocks all interaction with app beneath
- **Animation in**: fade + scale(0.95 → 1.0) over 300ms ease-out
- **Animation between steps**: cross-fade with slight translateX (Step 1 exits left, Step 2 enters right) over 250ms

### 4c. SettingsScreen

**Layout (560px wide card, centered, max-height 85vh, scrollable):**

- **Header** (20px padding): "Settings" (18px/700) + close button (✕ icon, top-right)
- **Two sections** with 28px gap:

  **AI Configuration section:**
  - Section header with Zap icon (accent purple)
  - "Model" select: GPT-4o, GPT-4o-mini, GPT-3.5-turbo (future: Claude, Gemini)
  - "API Key" input: password type, eye toggle, paste-from-clipboard button (16px icon button inside input)
  - "Test Connection" button → calls API with a minimal request → shows inline success/error badge

  **Database Configuration section:**
  - Section header with Database icon (success green)
  - "Database Type" select
  - "Connection String" textarea (monospace, 3 rows, resizable)
  - "Test Connection" button → attempts a ping → shows inline success/error badge

- **Footer** (sticky bottom, 20px padding, card background): Save button (primary, full width) + Cancel link
- **Dirty state**: if user changed fields since last save, Cancel shows "Discard changes?" inline confirmation
- **Save button**: disabled until required fields are filled and valid; loading state during save

### 4d. QueryWorkspace

**Layout (left panel, 60% default width, resizable divider):**

```
┌─────────────────────────────────────────────────────────┐
│ [●] Query Workspace          [Execute ▶] (or Cmd+Enter) │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [SQL textarea — monospace, 5 rows min, auto-grow]       │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ [error banner — red left border, dismissible]           │
│ [loading skeleton — shimmer animation]                   │
├─────────────────────────────────────────────────────────┤
│ Results: 142 rows          [filter input] [copy] [CSV ↓]  │
├─────────────────────────────────────────────────────────┤
│  id  │  name  │  email  │  created_at                  │
│  1   │  Alice │ a@b.com │ 2024-01-01 00:00:00          │
│  2   │  Bob   │ c@d.com │ 2024-01-02 00:00:00          │
│  ...                                                  │
└─────────────────────────────────────────────────────────┘
```

- **Header**: status dot (●, green=connected/red=error) + "Query Workspace" label + Execute button
- **Execute button**: primary style, shows spinner during execution, Cmd+Enter shortcut hint shown as tooltip on hover
- **SQL textarea**: JetBrains Mono 12.5px, auto-resize up to 40% viewport height, then scroll; placeholder: "Write your SQL query here…"
- **Error banner**: slides down from under textarea when query fails, 300ms ease-out; dismissible via ×
- **Results header**: row count left, filter input (180px wide, icon inside) + Copy + CSV export right
- **Results table**: zebra striping (alternating row backgrounds every other row), sticky column headers, column sort via click
- **Row hover**: CSS `:hover` — background shifts to `--color-bg-hover`, 100ms transition (no JS handlers)
- **Copy button**: copies all results as tab-separated; shows checkmark for 1500ms
- **CSV export**: downloads results as `results_YYYY-MM-DD_HH-mm.csv`

### 4e. MagicChat

**Layout (right panel, 40% default width, resizable divider):**

```
┌──────────────────────────────────────────┐
│ ✨ Magic Chat          [🗑 Clear] (btn-ghost)│
├──────────────────────────────────────────┤
│                                          │
│  [Assistant message — dark purple bg]     │
│  Here's a query to get all users:        │
│  ┌────────────────────────────────────┐  │
│  │ SELECT * FROM users ORDER BY       │  │
│  │ created_at DESC;                   │  │
│  │                        [📋 Copy]   │  │
│  └────────────────────────────────────┘  │
│                                          │
│  [User message — dark slate bg]          │
│  show me all users                       │
│                                          │
│  (empty state — shown when no messages)  │
│  ┌────────────────────────────────────┐  │
│  │ Example prompts:                   │  │
│  │ "Show me all tables"               │  │
│  │ "Count rows in orders"             │  │
│  │ "What columns does users have?"   │  │
│  └────────────────────────────────────┘  │
│                                          │
├──────────────────────────────────────────┤
│ [text input]                    [Send ▶] │
└──────────────────────────────────────────┘
```

- **Header**: sparkle icon + "Magic Chat" label, Clear button right-aligned
- **Messages area**: scrollable, auto-scrolls to bottom on new message (smooth behavior via `scrollIntoView`)
- **Assistant message bubble**: `--color-chat-assistant` background, border-radius 16px 16px 16px 4px (asymmetric — tail on bottom-left), max-width 85%
- **User message bubble**: `--color-chat-user` background, border-radius 16px 16px 4px 16px, max-width 75%, aligned right
- **SQL code block in assistant messages**:
  - Dark inset background (`--color-bg-tertiary`)
  - Monospace font (JetBrains Mono 12px)
  - Top-right: Copy button (icon only, shows checkmark on success)
  - Syntax highlighting via CSS (basic: keywords in accent color)
  - Border-radius 8px
- **Loading indicator**: three-dot pulse animation (not spinner) — three 6px dots that bounce sequentially
- **Typing indicator** (when AI is "thinking"): shows "MagicDB is thinking…" with the three-dot animation
- **Empty state**: example prompts in soft pill buttons — clicking fills the input
- **Input**: multi-line (Shift+Enter for newline, Enter to send), auto-grow textarea, 44px min-height, Send button disabled when empty

---

## 5. Animation Strategy

### Principles
- **Duration**: 150–300ms for micro-interactions; 300–400ms for layout changes; never exceed 500ms for any single transition
- **Easing**: `ease-out` for entries; `ease-in` for exits; `cubic-bezier(0.34, 1.56, 0.64, 1)` (spring-like overshoot) for playful feedback (button press, toggle)
- **Performance**: prefer `transform` and `opacity` only; no animating `width`/`height` directly (use `scale` or `max-height` patterns)
- **Reduced motion**: respect `prefers-reduced-motion` — all non-essential animations collapse to instant transitions

### Animation Map

| Trigger | Element | Animation | Duration | Easing |
|---------|---------|-----------|----------|--------|
| App launch | WelcomeModal | scale(0.95→1) + fade | 300ms | ease-out |
| WelcomeModal step transition | Modal content | cross-fade + translateX(±20px) | 250ms | ease-in-out |
| SettingsScreen open | Modal card | scale(0.97→1) + fade | 280ms | ease-out |
| SettingsScreen close | Modal card | scale(1→0.97) + fade | 200ms | ease-in |
| Tab switch | Active tab indicator | sliding underline, width+position | 200ms | spring |
| Button hover | Button background | background-color shift | 150ms | ease-out |
| Button press | Button | scale(0.97) + shadow reduce | 80ms | ease-in |
| Toast enter | Toast | translateX(120%→0) + fade | 250ms | spring(400,30) |
| Toast exit | Toast | translateX(0→120%) + fade | 200ms | ease-in |
| Query results appear | Result panel | fade + translateY(8px→0) | 300ms | ease-out |
| Loading skeleton | Skeleton shimmer | `shimmer` keyframe animation | 1500ms | linear, loop |
| Loading dots | Typing indicator | bounce (3 dots sequential) | 1200ms | ease-in-out, loop |
| Error banner | Error message | slideDown + fade | 300ms | ease-out |
| Panel resize | Divider | immediate (no animation — direct drag) | — | — |
| Copy success | Copy button icon | icon swap (copy→checkmark) | instant | — |
| Save success | Toast | slide in from right | 250ms | spring |

### Loading States

| Context | Loading State |
|---------|--------------|
| Query executing | Skeleton shimmer on result area (not spinner) |
| AI generating response | Three-dot bounce indicator + "MagicDB is thinking…" text |
| Settings saving | Button spinner + "Saving…" text (button width locked) |
| DB connection test | Inline spinner badge next to the Test button |
| API key test | Inline spinner badge next to the Test button |
| CSV export | Button spinner for ~500ms (file generation) |

### Reduced Motion
When `prefers-reduced-motion: reduce` is set:
- All transitions collapse to ≤100ms (or instant)
- Spring animations become linear
- Skeleton shimmer becomes a static grey placeholder
- Toast slide → instant opacity fade

---

## 6. Visual Direction

### Aesthetic
**"Midnight Studio"** — The palette is a deep blue-black void that recedes, letting content and data take center stage. The purple accent is the only chromatic noise — reserved for the actions and highlights that matter. Think: the command line got a luxury redesign.

### Color Usage
- **Background hierarchy**: 5 levels (`--color-bg-primary` → `quinary`) create depth without hard borders
- **Borders**: used sparingly (`--color-border`) — most separation is via background shade difference
- **Accent**: `--color-accent` (purple #7c5cfc) for CTAs, active states, selected tabs, links
- **Success/Error**: status colors are muted by default, intensified on the relevant element (toast left border, inline badge)
- **Chat bubbles**: deliberately desaturated from the main palette so they feel like a distinct surface

### Typography Scale (to be defined as CSS variables)
```
--text-xs:   11px
--text-sm:   12.5px
--text-base: 14px
--text-md:   15px
--text-lg:   18px
--text-xl:   22px
--text-2xl:  28px
```

### Spacing Scale (to be defined as CSS variables)
```
--space-xs:  4px
--space-sm:  8px
--space-md:  12px
--space-lg:  16px
--space-xl:  20px
--space-2xl: 24px
--space-3xl: 32px
--space-4xl: 40px
```

### Motion Principles (consequences for implementation)
- **Framer Motion** will be used for all component-level animations (welcome modal, settings, toasts, tab transitions, layout animations)
- **CSS transitions** for simple hover/focus state changes (buttons, inputs, links)
- **CSS keyframes** for ambient/loop animations (shimmer, spin, three-dot bounce)
- **No GSAP** — keep dependency count low; framer-motion is sufficient

---

## 7. Responsive Behavior

### Window Resize
- **Minimum window size**: 900×600px (enforced by Tauri)
- **Below 1100px width**: QueryWorkspace and MagicChat panels collapse to tabs (Query tab / Chat tab); panel split hidden
- **Below 900px**: show a "Please resize window" message (minimum enforced by Tauri anyway)

### Panel Resizing
- **Drag divider** between QueryWorkspace and MagicChat to redistribute space
- **Default split**: 60% Query / 40% Chat
- **Minimum panel width**: 280px (before the other panel takes full width)
- **Double-click divider**: resets to default 60/40 split

### SettingsScreen on Small Windows
- Below 600px width: SettingsScreen card goes edge-to-edge (no side margins), padding reduces to 16px

---

## 8. Accessibility Notes

- All interactive elements have visible `:focus-visible` ring (2px accent outline, 2px offset)
- Color contrast ratios: all text meets WCAG AA (4.5:1 minimum for body, 3:1 for large text)
- Modal overlays trap focus (Tab cycles within modal until closed)
- `aria-label` on all icon-only buttons (window controls, copy buttons, toggle buttons)
- `aria-live="polite"` region for toast notifications
- `role="status"` on loading indicators
- All form inputs have associated `<label>` elements
- Error messages are announced via `aria-describedby` linking to the input

---

*This document defines Phase 1 UX behavior. Detailed component specifications (exact prop interfaces, variant enums) will be defined in the visual system definition stage.*
