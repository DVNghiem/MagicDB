# Wireframe: MagicDB Phase 1

## Table of Contents
1. [App Shell](#1-app-shell)
2. [TopBar Layout](#2-topbar-layout)
3. [QueryWorkspace Layout](#3-queryworkspace-layout)
4. [MagicChat Layout](#4-magichat-layout)
5. [WelcomeModal Layout](#5-welcomemodal-layout)
6. [SettingsScreen Layout](#6-settingsscreen-layout)
7. [Responsive Behavior](#7-responsive-behavior)

---

## 1. App Shell

```
┌─────────────────────────────────────────────────────────────┐
│  TOPBAR (52px, fixed, z:40)                                 │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ [◉ MagicDB]   [Query | Chat]           [─] [□] [✕]   ││
│  └─────────────────────────────────────────────────────────┘│
├─────────────────────────────────────────────────────────────┤
│  CONTENT AREA (flex-grow: 1, overflow: hidden)             │
│  ┌──────────────────────────┬──────────────────────────────┤
│  │                          │                              │
│  │   QueryWorkspace         │   MagicChat                 │
│  │   (resizable, 60%)       │   (resizable, 40%)           │
│  │                          │                              │
│  │                          │                              │
│  └──────────────────────────┴──────────────────────────────┤
├─────────────────────────────────────────────────────────────┤
│  TOAST REGION (fixed bottom-right, z:100)                  │
│  ┌──────────────────┐                                       │
│  │ [toast stack]    │  ← stacked vertically, 8px gap       │
│  └──────────────────┘                                       │
└─────────────────────────────────────────────────────────────┘

OVERLAY LAYER (z:50+):
  ├── WelcomeModal (z:60) — full viewport overlay
  └── SettingsScreen (z:50) — full viewport overlay
```

### App Shell Specs

| Property | Value |
|----------|-------|
| Background | `var(--color-bg-primary)` (#0c0c14) |
| TopBar position | `fixed`, top: 0, left: 0, right: 0 |
| TopBar height | 52px |
| Content area | `calc(100vh - 52px)`, flex row |
| Toast region | `fixed`, bottom: 20px, right: 20px |
| Overlay backdrop | `blur(12px)`, `rgba(0,0,0,0.6)` |

---

## 2. TopBar Layout

```
FULL WIDTH: 1440px (or viewport width)
HEIGHT: 52px
BACKGROUND: var(--color-bg-secondary)
BORDER-BOTTOM: 1px solid var(--color-border)
DISPLAY: flex, align-items: center

┌──────────────────────────────────────────────────────────────────────────┐
│  LEFT SLOT (webkit-app-region: drag)          WIDTH: ~360px            │
│  ┌────────────────┐  ┌──────────────────┐                                 │
│  │ [◉ 18px icon]  │  │ MagicDB 15px/700 │  ← 10px gap between icon+text │
│  └────────────────┘  └──────────────────┘                                 │
│  PAD: 20px left                                            PAD: 12px gap │
├──────────────────────────────────────────────────────────────────────────┤
│  CENTER SLOT (no-drag)                  WIDTH: auto, centered            │
│  ┌─────────────────────────────────┐                                     │
│  │  [Query]  │  [Chat]              │  ← pill toggle, 4px gap            │
│  │  selected │  unselected          │  active tab: accent underline       │
│  └─────────────────────────────────┘                                     │
│  PAD: 12px gap                                         PAD: 12px gap     │
├──────────────────────────────────────────────────────────────────────────┤
│  RIGHT SLOT (no-drag)                           WIDTH: ~140px            │
│  ┌──────┐  ┌──────┐  ┌──────┐   PAD: 20px right                        │
│  │  ─   │  │  □   │  │  ✕   │   40px × 52px touch target each        │
│  │ min  │  │ max  │  │close │   hover: subtle bg tint                  │
│  └──────┘  └──────┘  └──────┘   active: scale(0.95)                   │
└──────────────────────────────────────────────────────────────────────────┘
```

### TopBar Specs

| Property | Value |
|----------|-------|
| Total height | 52px |
| Left slot width | ~360px (auto based on content) |
| Center slot | auto, centered via `position: absolute; left: 50%; transform: translateX(-50%)` |
| Right slot width | ~140px |
| Logo icon | 18px |
| Wordmark | 15px / 700 Inter |
| Tab button height | 32px |
| Tab padding | 12px horizontal |
| Tab gap | 4px |
| Window control button | 40px × 52px |
| TopBar padding | 0 horizontal, 0 vertical |
| Logo area padding-left | 20px |
| Window controls padding-right | 20px |
| Tab switcher gap | 12px |

### Tab Toggle Detail

```
Pill container:     background: var(--color-bg-tertiary), border-radius: 8px, padding: 4px
Tab (inactive):     color: var(--color-text-secondary), border-radius: 6px
Tab (active):       background: var(--color-bg-primary), color: var(--color-text-primary),
                    box-shadow: 0 1px 3px rgba(0,0,0,0.3)
Active indicator:   2px accent underline, slides between tabs (200ms spring)
```

### Window Controls Detail

```
Each button:  40px wide × 52px tall (full TopBar height)
Icons:        16px, centered
Hover:        background: var(--color-bg-hover), 150ms ease-out
Active:       scale(0.95), 80ms ease-in
Close hover:  background: #e81123, icon color: white
```

---

## 3. QueryWorkspace Layout

```
PANEL: 60% default width (resizable via react-resizable-panels)
MIN-PANEL-WIDTH: 280px
BACKGROUND: var(--color-bg-primary)
PADDING: 20px
DISPLAY: flex, flex-direction: column, gap: 12px

┌─────────────────────────────────────────────────────────────────┐
│  HEADER                                        HEIGHT: 40px     │
│  ┌──────────┐  ┌─────────────────────┐  ┌──────────────────┐  │
│  │ ● 12px  │  │ Query Workspace      │  │ [▶ Execute]     │  │
│  │ green/red│  │ 13px/600, primary   │  │ .btn-primary    │  │
│  │ status  │  │                      │  │ 90px × 32px     │  │
│  └──────────┘  └─────────────────────┘  └──────────────────┘  │
│  PAD: 0                  PAD: 8px gap         PAD: 0          │
├─────────────────────────────────────────────────────────────────┤
│  SQL EDITOR AREA                              MIN-HEIGHT: 120px │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  [textarea — JetBrains Mono 12.5px, monospace]          │ │
│  │  PAD: 12px                                              │ │
│  │  BGC: var(--color-bg-primary)                           │ │
│  │  BORDER: 1px solid var(--color-border)                  │ │
│  │  BORDER-RADIUS: 8px                                     │ │
│  │  AUTO-GROW: up to 40vh, then overflow-y: auto          │ │
│  │  PLACEHOLDER: "Write your SQL query here…"             │ │
│  │  RESIZE: none (via CSS)                                │ │
│  └───────────────────────────────────────────────────────────┘ │
│  MARGIN-BOTTOM: 12px                                          │
├─────────────────────────────────────────────────────────────────┤
│  ERROR BANNER (conditional)                   HEIGHT: auto      │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ ◀ 4px accent-red │ Error message text    │ [× dismiss] │ │
│  │ BGC: var(--color-error-soft)                              │ │
│  │ BORDER-RADIUS: 0 0 8px 8px (top open)                   │ │
│  │ ENTER: slideDown 300ms ease-out                          │ │
│  └───────────────────────────────────────────────────────────┘ │
│  MARGIN-BOTTOM: 12px (shown)                                  │
├─────────────────────────────────────────────────────────────────┤
│  RESULTS HEADER                              HEIGHT: 36px       │
│  ┌─────────────────┐  ┌─────────┐  ┌──────┐  ┌───────────┐  │
│  │ Results: 142 rows│  │ [🔍 ] │  │ [Copy]│  │ [CSV ↓]  │  │
│  │ 13px/500       │  │ filter  │  │.ghost │  │ .secondary│  │
│  └─────────────────┘  │  180px  │  └──────┘  └───────────┘  │
│  PAD: 0    PAD: 8px gap    PAD: 8px gap      PAD: 0          │
│  FILTER INPUT: .input-field, 180px wide                           │
├─────────────────────────────────────────────────────────────────┤
│  RESULTS TABLE (flex-grow: 1, overflow: auto)                                   │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  id  │  name   │  email           │  created_at           │ │
│  │──────┼─────────┼──────────────────┼──────────────────────│  ← TH bg: var(--color-bg-tertiary), 11px uppercase
│  │  1  │  Alice  │  alice@example.com │  2024-01-01 00:00   │  ← zebra: odd rows slightly lighter
│  │  2  │  Bob    │  bob@example.com   │  2024-01-02 00:00   │  ← hover: var(--color-bg-hover), 100ms
│  │  ... │  ...    │  ...              │  ...                 │  ← overflow-x: auto, overflow-y: auto
│  └───────────────────────────────────────────────────────────┘ │
│                                                                  │
│  SKELETON LOADER (during query):                                │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  ████████  │  ██████████  │  ██████████████  │  █████  │ │
│  │  shimmer animation, 1500ms linear loop                   │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### QueryWorkspace Specs

| Property | Value |
|----------|-------|
| Panel default width | 60% |
| Panel min width | 280px |
| Header height | 40px |
| Header padding | 0 |
| Section gap | 12px |
| SQL textarea min-height | 120px |
| SQL textarea max-height | 40vh (auto-grow) |
| SQL textarea font | JetBrains Mono / Fira Code, 12.5px |
| SQL textarea padding | 12px |
| SQL textarea border-radius | 8px |
| Error banner left border | 4px solid var(--color-error) |
| Filter input width | 180px |
| Results table font | 12.5px |
| Column header font | 11px, uppercase, 600 weight |
| Row hover transition | 100ms |
| Execute button | 90px × 32px |

### Resizable Divider (between QueryWorkspace and MagicChat)

```
WIDTH: 8px (hit area 12px)
COLOR: var(--color-border) default, var(--color-accent) on hover/drag
CURSOR: col-resize
DOUBLE-CLICK: resets to 60/40 default
```

---

## 4. MagicChat Layout

```
PANEL: 40% default width (resizable via react-resizable-panels)
MIN-PANEL-WIDTH: 280px
BACKGROUND: var(--color-bg-primary)
DISPLAY: flex, flex-direction: column

┌────────────────────────────────────────────────────────────────┐
│  HEADER                                        HEIGHT: 48px   │
│  PADDING: 0 16px                                              │
│  BORDER-BOTTOM: 1px solid var(--color-border)                  │
│  DISPLAY: flex, align-items: center, justify-content: space-between │
│  ┌─────────────────────┐                    ┌─────────────┐  │
│  │ ✨ Magic Chat        │                    │ [🗑 Clear]  │  │
│  │ 13px/600, primary   │                    │ .btn-ghost  │  │
│  └─────────────────────┘                    └─────────────┘  │
├────────────────────────────────────────────────────────────────┤
│  MESSAGES AREA (flex-grow: 1, overflow-y: auto, padding: 16px) │
│  DISPLAY: flex, flex-direction: column, gap: 12px              │
│  AUTO-SCROLL: smooth to messagesEndRef                        │
│                                                                  │
│  ASSISTANT MESSAGE:                                            │
│  ┌──────────────────────────────────────────────┐             │
│  │ BGC: var(--color-chat-assistant) (#1a1040)   │  ← max-width: 85%
│  │ BORDER-RADIUS: 16px 16px 16px 4px            │             │
│  │ PAD: 12px                                    │             │
│  │ MARGIN-BOTTOM: 12px                          │             │
│  │                                               │             │
│  │  Here's a query to get all users:            │             │
│  │                                               │             │
│  │  ┌─────────────────────────────────────────┐ │             │
│  │  │  SELECT * FROM users                    │ │  ← BGC:    │
│  │  │  ORDER BY created_at DESC;              │ │    var(--color-bg-tertiary)
│  │  │                          [📋 Copy 12px] │ │  ← top-right │
│  │  └─────────────────────────────────────────┘ │  ← border-radius: 8px
│  │                                               │  PAD: 10px
│  │  [Assistant avatar 24px ◉]                   │             │
│  └──────────────────────────────────────────────┘             │
│                                                                  │
│  USER MESSAGE:                                                 │
│  ┌──────────────────────────────────────────┐                  │
│  │ BGC: var(--color-chat-user) (#1e293b)   │  ← max-width: 75%
│  │ BORDER-RADIUS: 16px 16px 4px 16px      │  ← aligned right
│  │ PAD: 12px                               │                  │
│  │ MARGIN-BOTTOM: 12px                     │                  │
│  │                                          │                  │
│  │  show me all users                      │                  │
│  │                                          │                  │
│  │                            [User 24px ●] │                  │
│  └──────────────────────────────────────────┘                  │
│                                                                  │
│  TYPING INDICATOR:                                             │
│  ┌────────────────────────────────────┐                        │
│  │ BGC: var(--color-chat-assistant)   │                        │
│  │ "MagicDB is thinking…" 12px        │                        │
│  │ ○ ○ ○  (3 dots, sequential bounce) │                        │
│  └────────────────────────────────────┘                        │
│                                                                  │
│  EMPTY STATE (when no messages):                               │
│  ┌──────────────────────────────────────────────┐             │
│  │ BGC: var(--color-bg-tertiary)               │             │
│  │ BORDER-RADIUS: 12px                         │             │
│  │ PAD: 20px                                   │             │
│  │ CENTER, max-width: 320px                     │             │
│  │                                               │             │
│  │  Example prompts (clickable pills):          │             │
│  │  ┌──────────────────┐ ┌──────────────────┐  │             │
│  │  │ Show me all tables│ │ Count rows...   │  │  ← .badge  │
│  │  └──────────────────┘ └──────────────────┘  │    style,  gap: 8px
│  │  ┌──────────────────┐                        │             │
│  │  │ What columns...? │                        │             │
│  │  └──────────────────┘                        │             │
│  └──────────────────────────────────────────────┘             │
├────────────────────────────────────────────────────────────────┤
│  INPUT AREA (border-top: 1px solid var(--color-border))        │
│  PADDING: 12px                                                │
│  DISPLAY: flex, gap: 8px, align-items: flex-end              │
│  ┌─────────────────────────────────────┐  ┌──────────────┐   │
│  │  [textarea]                         │  │    [Send]   │   │
│  │  MIN-HEIGHT: 44px                  │  │  .btn-primary│   │
│  │  MAX-HEIGHT: 120px                  │  │  64px × 44px│   │
│  │  AUTO-GROW: textarea                │  │              │   │
│  │  FONT: 13px, line-height: 1.5       │  │    ▶        │   │
│  │  BORDER: 1px solid var(--color-border)│  └──────────────┘   │
│  │  BORDER-RADIUS: 8px                 │                      │
│  │  PAD: 10px 12px                     │                      │
│  │  Placeholder: "Ask MagicDB anything…"│                      │
│  │  Enter to send, Shift+Enter newline  │                      │
│  │  DISABLED: when empty              │                      │
│  └─────────────────────────────────────┘                      │
│  BACKGROUNDCOLOR: var(--color-bg-secondary)                   │
└────────────────────────────────────────────────────────────────┘
```

### MagicChat Specs

| Property | Value |
|----------|-------|
| Panel default width | 40% |
| Panel min width | 280px |
| Header height | 48px |
| Header padding | 0 16px |
| Messages padding | 16px |
| Message gap | 12px |
| Assistant message max-width | 85% |
| User message max-width | 75% |
| Message border-radius (assistant) | 16px 16px 16px 4px |
| Message border-radius (user) | 16px 16px 4px 16px |
| SQL code block border-radius | 8px |
| SQL code block padding | 10px |
| Copy button size | 16px icon |
| Input min-height | 44px |
| Input max-height | 120px |
| Input border-radius | 8px |
| Send button size | 64px × 44px |
| Typing indicator dot size | 6px each |
| Empty state max-width | 320px |
| Empty state padding | 20px |

### Loading States

```
Three-dot bounce:  ○ ○ ○
  - dot size: 6px
  - gap: 4px
  - animation: bounce sequential, 1200ms ease-in-out infinite
  - dot 1: 0ms delay
  - dot 2: 200ms delay
  - dot 3: 400ms delay
```

---

## 5. WelcomeModal Layout

```
FULL VIEWPORT OVERLAY (position: fixed, inset: 0)
BACKDROP: blur(12px), rgba(0,0,0,0.6)
Z-INDEX: 60
DISPLAY: flex, align-items: center, justify-content: center

┌────────────────────────────────────────────────────────────────┐
│  CARD (centered)                           WIDTH: 480px       │
│  MAX-HEIGHT: 90vh, overflow-y: auto       PADDING: 40px      │
│  BACKGROUND: var(--color-bg-secondary)                        │
│  BORDER-RADIUS: 16px                                         │
│  ENTER ANIMATION: scale(0.95→1) + fade, 300ms ease-out     │
│                                                                 │
│  STEP 1 — BRAND INTRO (default visible):                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              [◉ MagicDB logo, 48px centered]            │  │
│  │              MARGIN-BOTTOM: 24px                         │  │
│  │                                                             │  │
│  │              Welcome to MagicDB                            │  │
│  │              28px/800, primary text                       │  │
│  │              MARGIN-BOTTOM: 8px                           │  │
│  │                                                             │  │
│  │              Your AI-powered database IDE                  │  │
│  │              14px, secondary text                          │  │
│  │              MARGIN-BOTTOM: 32px                           │  │
│  │                                                             │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐            │  │
│  │  │  ⚡ icon   │ │  ✨ icon   │ │  ⚡ icon   │            │  │
│  │  │  Write SQL │ │  Natural   │ │  Instant   │            │  │
│  │  │  Faster    │ │  Language  │ │  Results   │            │  │
│  │  │  11px desc │ │  11px desc │ │  11px desc │            │  │
│  │  └────────────┘ └────────────┘ └────────────┘            │  │
│  │  GAP: 16px  │  PAD: 16px  │  BORDER: 1px subtle        │  │
│  │  BGC: var(--color-bg-tertiary)                            │  │
│  │  BORDER-RADIUS: 12px                                      │  │
│  │  MARGIN-BOTTOM: 32px                                      │  │
│  │                                                             │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │         Get Started  →                              │  │  │
│  │  │         .btn-primary, 44px tall, full width         │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  │                                                             │  │
│  │  STEP INDICATOR (dots):  ● ○                              │  │
│  │  CENTERED, 6px dots, 8px gap                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  STEP 2 — QUICK SETUP (hidden initially, animated in):         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ← back button (top-left, ghost, 32px)                   │  │
│  │                                                             │  │
│  │  Let's get started                         MARGIN-BOTTOM: 24px │
│  │  22px/700                                                  │  │
│  │                                                             │  │
│  │  Database Type                              MARGIN-BOTTOM: 8px  │
│  │  12px/secondary                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │ [● PostgreSQL] [○ MySQL] [○ SQLite] [○ Other]     │  │  │
│  │  │ radio group, horizontal wrap, gap: 8px             │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │  MARGIN-BOTTOM: 20px                                     │  │
│  │                                                             │  │
│  │  Connection String                       MARGIN-BOTTOM: 8px  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  postgresql://user:pass@localhost:5432/mydb       │  │  │
│  │  │  monospace placeholder, .input-field              │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │  MARGIN-BOTTOM: 20px                                     │  │
│  │                                                             │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  ▼ Add API Key (optional)  (collapsible toggle)   │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │  MARGIN-BOTTOM: 20px                                     │  │
│  │                                                             │  │
│  │  [Collapsible section — expanded state]:                  │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  API Key                                          │  │  │
│  │  │  [________________________] [📋 paste] [👁 toggle]│  │  │
│  │  │  .input-field, password type                       │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                             │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │         Start Using MagicDB  →                     │  │  │
│  │  │         .btn-primary, 44px tall, full width        │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                             │  │
│  │  STEP INDICATOR:  ○ ●                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘

STEP TRANSITION: cross-fade + translateX(±20px), 250ms ease-in-out
  Step 1 exits: translateX(-20px), fade out
  Step 2 enters: translateX(+20px→0), fade in
```

### WelcomeModal Specs

| Property | Value |
|----------|-------|
| Card width | 480px |
| Card padding | 40px |
| Card max-height | 90vh |
| Card border-radius | 16px |
| Logo size | 48px |
| Feature card padding | 16px |
| Feature card border-radius | 12px |
| Primary button height | 44px |
| Primary button border-radius | 8px |
| Step dot size | 6px |
| Step dot gap | 8px |
| Back button size | 32px |
| Radio option gap | 8px |
| Section margin-bottom | 20px |
| Input height | 40px |
| Paste/paste button | 16px icon inside input-right |

### Collapsible API Key Section

```
Collapsed:  "▼ Add API Key (optional)" — 32px tall clickable row
Expanded:   reveals API key input with 200ms slideDown
Toggle:     arrow rotates 180° on expand
```

---

## 6. SettingsScreen Layout

```
FULL VIEWPORT OVERLAY (position: fixed, inset: 0)
BACKDROP: blur(8px), rgba(0,0,0,0.6)
Z-INDEX: 50
DISPLAY: flex, align-items: center, justify-content: center

┌────────────────────────────────────────────────────────────────┐
│  CARD (centered)                           WIDTH: 560px       │
│  MAX-HEIGHT: 85vh, overflow-y: auto       PADDING: 0         │
│  BACKGROUND: var(--color-bg-secondary)                       │
│  BORDER-RADIUS: 16px                                         │
│  ENTER ANIMATION: scale(0.97→1) + fade, 280ms ease-out     │
│  CLOSE ANIMATION: scale(1→0.97) + fade, 200ms ease-in      │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  HEADER                               PAD: 20px        │
│  │  DISPLAY: flex, justify-content: space-between           │
│  │  BORDER-BOTTOM: 1px solid var(--color-border)           │
│  │  ┌────────────────────────────┐  ┌──────────────────┐  │
│  │  │  Settings                  │  │  [✕] 32px       │  │
│  │  │  18px/700                  │  │  .btn-ghost      │  │
│  │  └────────────────────────────┘  └──────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  CONTENT                               PAD: 24px        │
│  │  OVERFLOW-Y: auto, max-height: calc(85vh - 140px)      │
│  │  DISPLAY: flex, flex-direction: column, gap: 28px       │
│  │                                                             │
│  │  ══════════════════════════════════════════════════════   │
│  │  SECTION 1: AI Configuration                             │
│  │  ══════════════════════════════════════════════════════   │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  ⚡ AI Configuration              14px/600, accent │  │  │
│  │  │  MARGIN-BOTTOM: 20px                               │  │  │
│  │  │                                                     │  │  │
│  │  │  Model                          MARGIN-BOTTOM: 8px │  │  │
│  │  │  ┌──────────────────────────────────────────────┐  │  │  │
│  │  │  │  GPT-4o  ▼                                  │  │  │  │
│  │  │  │  .select-field, full width, 40px tall      │  │  │  │
│  │  │  └──────────────────────────────────────────────┘  │  │  │
│  │  │  MARGIN-BOTTOM: 16px                            │  │  │
│  │  │                                                     │  │  │
│  │  │  API Key                          MARGIN-BOTTOM: 8px│  │
│  │  │  ┌──────────────────────────────────────────┐ ┌──┐ │  │  │
│  │  │  │  ••••••••••••••••••                   │ │👁 │ │  │  │
│  │  │  │  .input-field, password, 40px tall     │ └──┘ │  │  │
│  │  │  └──────────────────────────────────────────────┘     │  │
│  │  │  MARGIN-BOTTOM: 12px                               │  │
│  │  │  ┌───────────────────────────────────────────────┐  │  │
│  │  │  │  [Test Connection]  → inline result badge    │  │  │
│  │  │  │  .btn-secondary, 32px tall                   │  │  │
│  │  │  └───────────────────────────────────────────────┘  │  │
│  │  │  [Test result: ✓ Connected  or  ✕ Failed: reason]  │  │
│  │  └────────────────────────────────────────────────────┘  │
│  │                                                             │
│  │  ══════════════════════════════════════════════════════   │
│  │  SECTION 2: Database Configuration                         │
│  │  ══════════════════════════════════════════════════════   │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  🗄 Database Configuration       14px/600, success  │  │  │
│  │  │  MARGIN-BOTTOM: 20px                               │  │  │
│  │  │                                                     │  │  │
│  │  │  Database Type                    MARGIN-BOTTOM: 8px│  │  │
│  │  │  ┌──────────────────────────────────────────────┐  │  │  │
│  │  │  │  PostgreSQL  ▼                              │  │  │  │
│  │  │  │  .select-field, full width, 40px tall      │  │  │  │
│  │  │  └──────────────────────────────────────────────┘  │  │  │
│  │  │  MARGIN-BOTTOM: 16px                            │  │  │
│  │  │                                                     │  │  │
│  │  │  Connection String                MARGIN-BOTTOM: 8px│  │
│  │  │  ┌──────────────────────────────────────────────┐  │  │  │
│  │  │  │  postgresql://user:pass@                    │  │  │  │
│  │  │  │  localhost:5432/mydb                        │  │  │  │
│  │  │  │  .input-field, monospace, 3 rows            │  │  │  │
│  │  │  │  RESIZE: vertical only                      │  │  │  │
│  │  │  └──────────────────────────────────────────────┘  │  │  │
│  │  │  MARGIN-BOTTOM: 12px                               │  │  │
│  │  │  ┌───────────────────────────────────────────────┐  │  │  │
│  │  │  │  [Test Connection]  → inline result badge    │  │  │  │
│  │  │  │  .btn-secondary, 32px tall                   │  │  │  │
│  │  │  └───────────────────────────────────────────────┘  │  │  │
│  │  │  [Test result: ✓ Connected  or  ✕ Failed: reason]  │ │
│  │  └────────────────────────────────────────────────────┘  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  FOOTER (sticky bottom)                 PAD: 20px        │
│  │  BACKGROUNDCOLOR: var(--color-bg-secondary)              │
│  │  BORDER-TOP: 1px solid var(--color-border)             │
│  │  DISPLAY: flex, gap: 12px, align-items: center         │
│  │  ┌────────────────────────────────┐  ┌───────────────┐  │
│  │  │  [Cancel]                      │  │  [Save]       │  │
│  │  │  .btn-ghost                    │  │  .btn-primary │  │
│  │  │                                 │  │  FULL WIDTH   │  │
│  │  │  [Discard changes? inline      │  │  DISABLED:    │  │
│  │  │   confirm if dirty]            │  │  when invalid │  │
│  │  └────────────────────────────────┘  └───────────────┘  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

### SettingsScreen Specs

| Property | Value |
|----------|-------|
| Card width | 560px |
| Card max-height | 85vh |
| Header padding | 20px |
| Content padding | 24px |
| Content max-height | `calc(85vh - 140px)` |
| Section gap | 28px |
| Header height | ~60px |
| Footer padding | 20px |
| Footer height | ~72px |
| Input height | 40px |
| Select height | 40px |
| Test button height | 32px |
| Close button | 32px |
| Icon size (section) | 16px |
| Label font | 12px / secondary |
| Section header font | 14px / 600 |
| Card title font | 18px / 700 |

### Test Connection Inline Result

```
SUCCESS:  ✓ Connected  — green badge, left border green
ERROR:    ✕ Failed: [reason]  — red badge, left border red
LOADING:  (loader animation) — spinner inline
PLACEMENT: below the Test Connection button, 8px gap
WIDTH: auto, inline-block
ENTER: fade + slideDown 200ms
```

---

## 7. Responsive Behavior

### Window Size Breakpoints

```
┌─────────────────────────────────────────────────────────────────┐
│  ≥ 1100px:  Full dual-panel layout                              │
│             QueryWorkspace (60%) | MagicChat (40%)              │
│             Resizable divider, min 280px each                   │
├─────────────────────────────────────────────────────────────────┤
│  900px – 1099px:  Tab-based layout (panel split hidden)         │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  [Query]  │  [Chat]    ← tabs replace panel split        │  │
│  └───────────────────────────────────────────────────────────┘  │
│  Active tab takes full width                                    │
│  Tab switching: cross-fade, 200ms                                │
├─────────────────────────────────────────────────────────────────┤
│  < 900px:  Minimum enforced by Tauri (minWidth: 900)             │
│            Window cannot be resized below minimum                │
└─────────────────────────────────────────────────────────────────┘
```

### Panel Resize Behavior

```
DEFAULT SPLIT:     60% Query / 40% Chat
MIN PANEL WIDTH:  280px (if panel would go below, other takes full width)
RESIZE HANDLE:    8px wide, accent color on hover/drag
DOUBLE-CLICK:     resets to 60/40 default
TOUCH:            same as mouse (react-resizable-panels handles this)
```

### SettingsScreen Responsive

```
≥ 600px:  Card 560px wide, 24px content padding
< 600px:  Card edge-to-edge (no side margins), padding 16px
          Footer buttons stack if needed
```

### Toast Stack Behavior

```
MAX VISIBLE:      3 toasts
STACK GAP:        8px
STACK DIRECTION:  bottom-up (newest on bottom)
OVERFLOW:         oldest dismissed when max reached
POSITION:         bottom: 20px, right: 20px, fixed
```

---

## Component Spacing Summary

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | 4px | Icon gaps, dot gaps |
| `--space-sm` | 8px | Button gaps, input gaps |
| `--space-md` | 12px | Section internal gaps |
| `--space-lg` | 16px | Panel padding, message gaps |
| `--space-xl` | 20px | Card padding, header padding |
| `--space-2xl` | 24px | Section header margins |
| `--space-3xl` | 32px | Major section separations |
| `--space-4xl` | 40px | Modal card padding |

---

## Typography Scale Summary

| Token | Value | Usage |
|-------|-------|-------|
| `--text-xs` | 11px | Badges, column headers uppercase |
| `--text-sm` | 12.5px | SQL textarea, results table |
| `--text-base` | 14px | Body text, messages, inputs |
| `--text-md` | 15px | App wordmark, tab labels |
| `--text-lg` | 18px | Settings title, section headers |
| `--text-xl` | 22px | Modal headings (step 2) |
| `--text-2xl` | 28px | WelcomeModal heading (step 1) |
