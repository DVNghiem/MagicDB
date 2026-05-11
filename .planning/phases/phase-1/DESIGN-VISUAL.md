# Visual System Definition: MagicDB Phase 1

## Overview

This document defines the **Midnight Studio** visual design system — a cohesive dark theme optimized for developer tools. It extends the existing `src/index.css` foundation into a complete, implementation-ready token system.

**Design Philosophy**: Deep blue-black voids with a single purple accent. Precision over decoration. Every pixel earns its place.

---

## 1. Color System

### 1a. Background Hierarchy (5 Levels)

The background stack creates depth without hard borders — surfaces recede naturally.

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg-primary` | `#0a0a0f` | App shell, page background |
| `--color-bg-secondary` | `#12121a` | TopBar, cards, modal backgrounds |
| `--color-bg-tertiary` | `#1a1a28` | Table headers, input backgrounds, code blocks |
| `--color-bg-hover` | `#22223a` | Row hover, button hover states |
| `--color-bg-active` | `#2a2a45` | Active/pressed states |
| `--color-bg-overlay` | `#0a0a0fcc` | Toast backgrounds (semi-transparent) |

**Chat Bubble Surfaces** (deliberately desaturated, feel like a distinct surface):

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-chat-user` | `#1e293b` | User message bubble |
| `--color-chat-assistant` | `#1a1040` | Assistant message bubble |

**Glass/Virtual Surfaces**:

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-surface` | `#16162266` | Glass panels (66 = 40% opacity) |
| `--color-surface-elevated` | `#1e1e30` | Elevated glass (cards in overlays) |

### 1b. Border Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-border` | `#2a2a42` | Default borders, dividers |
| `--color-border-subtle` | `#1e1e32` | Subtle separators, card borders |
| `--color-border-strong` | `#3a3a5c` | Focused inputs, active elements |

### 1c. Text Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-text-primary` | `#eeeef0` | Headings, primary content |
| `--color-text-secondary` | `#9898b0` | Labels, secondary content |
| `--color-text-muted` | `#686880` | Placeholders, disabled text |
| `--color-text-inverse` | `#0a0a0f` | Text on accent/light backgrounds |

### 1d. Accent Colors (Purple — the single chromatic note)

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-accent` | `#7c5cfc` | Primary CTA, active states, links |
| `--color-accent-hover` | `#8e72ff` | Hover state for accent elements |
| `--color-accent-active` | `#6344e0` | Pressed/active accent state |
| `--color-accent-soft` | `#7c5cfc1a` | Focus rings (10% opacity), soft backgrounds |
| `--color-accent-gradient` | `linear-gradient(135deg, #7c5cfc, #6344e0)` | Primary button background |

### 1e. Semantic Colors

| Token | Hex | Soft Variant | Usage |
|-------|-----|--------------|-------|
| `--color-success` | `#34d399` | `#34d39915` | Connected, saved, valid |
| `--color-error` | `#f87171` | `#f8717115` | Errors, failed, invalid |
| `--color-warning` | `#fbbf24` | `#fbbf2415` | Warnings, caution states |

### 1f. CSS Implementation

```css
:root {
  /* Backgrounds */
  --color-bg-primary:    #0a0a0f;
  --color-bg-secondary:  #12121a;
  --color-bg-tertiary:   #1a1a28;
  --color-bg-hover:      #22223a;
  --color-bg-active:     #2a2a45;
  --color-bg-overlay:    #0a0a0fcc;

  /* Chat bubbles */
  --color-chat-user:       #1e293b;
  --color-chat-assistant:   #1a1040;

  /* Surfaces */
  --color-surface:         #16162266;
  --color-surface-elevated: #1e1e30;

  /* Borders */
  --color-border:       #2a2a42;
  --color-border-subtle: #1e1e32;
  --color-border-strong: #3a3a5c;

  /* Text */
  --color-text-primary:   #eeeef0;
  --color-text-secondary: #9898b0;
  --color-text-muted:     #686880;
  --color-text-inverse:   #0a0a0f;

  /* Accent (Purple) */
  --color-accent:        #7c5cfc;
  --color-accent-hover:  #8e72ff;
  --color-accent-active: #6344e0;
  --color-accent-soft:   #7c5cfc1a;
  --color-accent-gradient: linear-gradient(135deg, #7c5cfc, #6344e0);

  /* Semantic */
  --color-success:     #34d399;
  --color-success-soft: #34d39915;
  --color-error:       #f87171;
  --color-error-soft:  #f8717115;
  --color-warning:     #fbbf24;
  --color-warning-soft: #fbbf2415;
}
```

---

## 2. Typography System

### 2a. Font Families

```css
--font-sans:       'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono:       'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'SF Mono', Consolas, monospace;
```

- **Inter** — UI text, headings, labels. Loaded from Google Fonts.
- **JetBrains Mono** — SQL editor, code blocks, connection strings. Loaded from Google Fonts.

### 2b. Type Scale

| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `--text-xs` | 11px | 1.5 | 600 | Badges, column headers (uppercase) |
| `--text-sm` | 12.5px | 1.5 | 400 | SQL textarea, results table, code |
| `--text-base` | 14px | 1.6 | 400 | Body text, messages, inputs |
| `--text-md` | 15px | 1.4 | 700 | App wordmark, tab labels |
| `--text-lg` | 18px | 1.3 | 700 | Settings title, section headers |
| `--text-xl` | 22px | 1.3 | 700 | Modal headings (step 2) |
| `--text-2xl` | 28px | 1.2 | 800 | WelcomeModal heading (step 1) |

### 2c. CSS Implementation

```css
:root {
  --font-sans:  'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono:  'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'SF Mono', Consolas, monospace;

  --text-xs:   11px;
  --text-sm:   12.5px;
  --text-base: 14px;
  --text-md:   15px;
  --text-lg:   18px;
  --text-xl:   22px;
  --text-2xl:  28px;

  --weight-regular:  400;
  --weight-medium:   500;
  --weight-semibold: 600;
  --weight-bold:     700;
  --weight-extrabold: 800;

  --leading-tight:  1.2;
  --leading-snug:    1.3;
  --leading-normal:  1.5;
  --leading-relaxed: 1.6;
}
```

**Note**: `--text-sm` (12.5px) intentionally breaks the standard 4px type scale for better code readability. This is acceptable for developer tooling.

---

## 3. Spacing Scale

All spacing uses a **4px base unit**. CSS variables use `rem` for accessibility.

| Token | rem | px | Usage |
|-------|-----|----|-------|
| `--space-1` | 0.25rem | 4px | Icon gaps, dot gaps |
| `--space-2` | 0.5rem | 8px | Button gaps, input gaps |
| `--space-3` | 0.75rem | 12px | Section internal gaps |
| `--space-4` | 1rem | 16px | Panel padding, message gaps |
| `--space-5` | 1.25rem | 20px | Card padding, header padding |
| `--space-6` | 1.5rem | 24px | Section margins |
| `--space-8` | 2rem | 32px | Major section separations |
| `--space-10` | 2.5rem | 40px | Modal card padding |
| `--space-12` | 3rem | 48px | Large layout gaps |
| `--space-16` | 4rem | 64px | Maximum gaps |

**Alias tokens** (semantic names for common use cases):

| Token | Alias of | Usage |
|-------|----------|-------|
| `--space-xs` | `--space-1` | Tightest gaps |
| `--space-sm` | `--space-2` | Button gaps |
| `--space-md` | `--space-3` | Section internals |
| `--space-lg` | `--space-4` | Panel padding |
| `--space-xl` | `--space-5` | Card padding |
| `--space-2xl` | `--space-6` | Section margins |
| `--space-3xl` | `--space-8` | Major separations |
| `--space-4xl` | `--space-10` | Modal padding |

### 3a. CSS Implementation

```css
:root {
  --space-1:  0.25rem;  /*  4px */
  --space-2:  0.5rem;   /*  8px */
  --space-3:  0.75rem;  /* 12px */
  --space-4:  1rem;      /* 16px */
  --space-5:  1.25rem;  /* 20px */
  --space-6:  1.5rem;   /* 24px */
  --space-8:  2rem;     /* 32px */
  --space-10: 2.5rem;    /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */

  /* Semantic aliases */
  --space-xs:   --space-1;
  --space-sm:   --space-2;
  --space-md:   --space-3;
  --space-lg:   --space-4;
  --space-xl:   --space-5;
  --space-2xl:  --space-6;
  --space-3xl:  --space-8;
  --space-4xl:  --space-10;
}
```

**Important**: CSS custom properties cannot alias other custom properties directly. Use them as placeholders and expand in components, or use Tailwind's spacing scale which already matches this system.

---

## 4. Border Radius

### 4a. Radius Scale

| Token | px | Usage |
|-------|----|-------|
| `--radius-sm` | 4px | Tags, small badges |
| `--radius-md` | 6px | Ghost buttons, small inputs |
| `--radius-lg` | 8px | Primary/secondary buttons, inputs |
| `--radius-xl` | 12px | Cards, panels |
| `--radius-2xl` | 16px | Modals, large cards |
| `--radius-full` | 9999px | Pills, toggle indicators |

### 4b. Component-Specific Radii

| Component | Token | Value |
|-----------|-------|-------|
| Buttons (primary/secondary) | `--radius-lg` | 8px |
| Ghost buttons | `--radius-md` | 6px |
| Input fields | `--radius-lg` | 8px |
| Select fields | `--radius-lg` | 8px |
| Cards | `--radius-xl` | 12px |
| Modal cards | `--radius-2xl` | 16px |
| Badges/pills | `--radius-full` | 9999px |
| SQL code blocks | `--radius-md` | 6px |
| Chat bubbles (assistant) | — | `16px 16px 16px 4px` |
| Chat bubbles (user) | — | `16px 16px 4px 16px` |
| Table cells | `--radius-sm` | 4px |
| Toast | `--radius-lg` | 8px |

### 4c. CSS Implementation

```css
:root {
  --radius-sm:    4px;
  --radius-md:   6px;
  --radius-lg:   8px;
  --radius-xl:   12px;
  --radius-2xl:  16px;
  --radius-full:  9999px;
}
```

---

## 5. Shadow / Elevation System

All shadows use **rgba black** — no colored shadows in a dark theme. Shadows create the illusion of floating surfaces.

### 5a. Elevation Scale

| Token | Shadow Value | Usage |
|-------|-------------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.3)` | Subtle lift, active tab indicator |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,0.4)` | Dropdowns, popovers |
| `--shadow-lg` | `0 8px 24px rgba(0,0,0,0.5)` | Modals, floating panels |
| `--shadow-xl` | `0 16px 48px rgba(0,0,0,0.6)` | Full-screen overlays |

### 5b. Component Shadows

| Component | Shadow | When |
|-----------|--------|------|
| Card | `--shadow-sm` | Default |
| Card (hover) | `--shadow-md` | Interactive cards |
| Modal | `--shadow-lg` | SettingsScreen, WelcomeModal |
| Toast | `--shadow-md` | Always |
| Primary button (hover) | `0 4px 20px var(--color-accent-soft)` | Special glow on hover |
| Tab (active) | `0 1px 3px rgba(0,0,0,0.3)` | Active tab indicator |

### 5c. CSS Implementation

```css
:root {
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.3);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.4);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.5);
  --shadow-xl: 0 16px 48px rgba(0,0,0,0.6);
  --shadow-accent: 0 4px 20px var(--color-accent-soft);
}
```

---

## 6. Motion / Duration System

### 6a. Duration Scale

| Token | ms | Usage |
|-------|----|-------|
| `--duration-instant` | 50ms | Icon swaps (copy→checkmark) |
| `--duration-fast` | 100ms | Button press scale, immediate feedback |
| `--duration-normal` | 150ms | Hover states, color transitions |
| `--duration-slow` | 200ms | Modal open/close, tab switches |
| `--duration-slower` | 300ms | Page transitions, layout changes |

### 6b. Easing Functions

| Token | Value | Usage |
|-------|----|-------|
| `--ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | Entries, fades in |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Exits, fades out |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | Tab transitions |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Button press, playful feedback |
| `--ease-spring-stiff` | `cubic-bezier(0.4, 0, 0.2, 1)` with stiffness 400 damping 30 | Toast enter |

### 6c. Framer Motion Spring Configs (for JS/React)

```typescript
const springs = {
  // Button press feedback
  buttonPress: { type: "spring", stiffness: 500, damping: 30 },
  // Tab indicator sliding
  tabSlide: { type: "spring", stiffness: 400, damping: 30 },
  // Toast enter
  toastEnter: { type: "spring", stiffness: 400, damping: 30 },
  // Modal scale
  modalEnter: { type: "spring", stiffness: 300, damping: 25 },
  // Layout animations (panel resize — use with AnimateLayoutEnvironment)
  layoutSpring: { type: "spring", stiffness: 500, damping: 35 },
};
```

### 6d. Animation Map (CSS Keyframes)

| Name | Property | Duration | Easing | Loop |
|------|----------|----------|--------|------|
| `fadeIn` | opacity, translateY(4px→0) | 300ms | ease-out | No |
| `slideIn` | translateY(10px→0), opacity | 300ms | ease-out | No |
| `slideInRight` | translateX(120%→0), opacity | 250ms | spring | No |
| `slideOutRight` | translateX(0→120%), opacity | 200ms | ease-in | No |
| `spin` | rotate(0→360deg) | 1s | linear | Yes |
| `shimmer` | backgroundPosition(-200%→200%) | 1.5s | linear | Yes |
| `pulse` | opacity(0.4→0.8) | 1.5s | ease-in-out | Yes |
| `bounce` | translateY(0→-4px→0) | 1.2s | ease-in-out | Yes (staggered per dot) |
| `scaleIn` | scale(0.95→1), opacity | 300ms | ease-out | No |
| `scaleOut` | scale(1→0.97), opacity | 200ms | ease-in | No |

### 6e. Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 100ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 50ms !important;
  }
}
```

### 6f. CSS Implementation

```css
:root {
  --duration-instant:  50ms;
  --duration-fast:     100ms;
  --duration-normal:   150ms;
  --duration-slow:      200ms;
  --duration-slower:    300ms;

  --ease-out:       cubic-bezier(0, 0, 0.2, 1);
  --ease-in:        cubic-bezier(0.4, 0, 1, 1);
  --ease-in-out:    cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring:    cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

---

## 7. CSS Variable Naming Convention

All tokens follow a consistent naming pattern:

| Category | Pattern | Examples |
|----------|---------|----------|
| Colors | `--color-{role}` | `--color-bg-primary`, `--color-accent`, `--color-text-secondary` |
| Backgrounds | `--color-bg-{level}` | `--color-bg-primary`, `--color-bg-hover` |
| Borders | `--color-border` | `--color-border`, `--color-border-subtle` |
| Text | `--color-text-{weight}` | `--color-text-primary`, `--color-text-muted` |
| Semantic | `--color-{state}` | `--color-success`, `--color-error` |
| Typography | `--text-{size}` | `--text-xs`, `--text-base` |
| Font weight | `--weight-{name}` | `--weight-regular`, `--weight-bold` |
| Line height | `--leading-{name}` | `--leading-tight`, `--leading-normal` |
| Spacing | `--space-{n}` | `--space-1`, `--space-4` |
| Border radius | `--radius-{size}` | `--radius-sm`, `--radius-lg` |
| Shadows | `--shadow-{size}` | `--shadow-sm`, `--shadow-lg` |
| Duration | `--duration-{speed}` | `--duration-fast`, `--duration-slow` |
| Easing | `--ease-{name}` | `--ease-out`, `--ease-spring` |
| Z-index | `--z-{component}` | `--z-modal`, `--z-toast`, `--z-topbar` |

**Derived token aliases** (e.g., `--space-xs`) should be documented but expanded in components for CSS compatibility.

---

## 8. Z-Index Scale

| Token | Value | Usage |
|-------|----|-------|
| `--z-base` | 0 | Default content |
| `--z-raised` | 10 | Hovered elements |
| `--z-dropdown` | 40 | Dropdowns, popovers |
| `--z-topbar` | 40 | TopBar |
| `--z-modal` | 50 | SettingsScreen |
| `--z-toast` | 100 | Toast notifications |
| `--z-welcome` | 60 | WelcomeModal |

---

## 9. Component Visual Specs

### 9a. Primary Button `.btn-primary`

```css
.btn-primary {
  /* Default */
  background: var(--color-accent-gradient);
  color: white;
  border: none;
  box-shadow: none;

  /* Hover */
  background: linear-gradient(135deg, var(--color-accent-hover), #7054f0);
  box-shadow: var(--shadow-accent);
  transform: translateY(-1px);

  /* Active/Pressed */
  transform: scale(0.97);
  box-shadow: none;
  background: var(--color-accent-active);

  /* Disabled */
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;

  /* Loading (spinner replaces icon) */
  /* Button width locked — no layout shift */
}
```

**Specs**: height 44px (large), 32px (medium), padding 8px 20px (large), gap 8px, font-size 13px, font-weight 500.

### 9b. Secondary Button `.btn-secondary`

```css
.btn-secondary {
  /* Default */
  background: var(--color-bg-tertiary);
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);

  /* Hover */
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
  border-color: var(--color-border);

  /* Active */
  background: var(--color-bg-active);

  /* Disabled */
  opacity: 0.4;
  cursor: not-allowed;
}
```

### 9c. Ghost Button `.btn-ghost`

```css
.btn-ghost {
  /* Default */
  background: transparent;
  color: var(--color-text-secondary);
  border: none;

  /* Hover */
  background: var(--color-bg-hover);
  color: var(--color-text-primary);

  /* Active */
  background: var(--color-bg-active);

  /* Disabled */
  opacity: 0.4;
  cursor: not-allowed;
}
```

### 9d. Input Field `.input-field`

```css
.input-field {
  /* Default */
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  color: var(--color-text-primary);
  font-size: var(--text-base);
  padding: 10px 14px;

  /* Hover */
  border-color: var(--color-border-strong);

  /* Focus */
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
  outline: none;

  /* Error */
  border-color: var(--color-error);
  box-shadow: 0 0 0 3px var(--color-error-soft);

  /* Disabled */
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--color-bg-secondary);
}

/* Placeholder */
.input-field::placeholder {
  color: var(--color-text-muted);
}
```

### 9e. Select Field `.select-field`

Same as `.input-field` plus:
```css
.select-field {
  appearance: none;
  background-image: url("data:image/svg+xml,<svg ...>");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
  cursor: pointer;
}
```

### 9f. Card `.card`

```css
.card {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
}

/* Interactive card (hoverable) */
.card-interactive {
  /* Hover */
  box-shadow: var(--shadow-md);
  border-color: var(--color-border-strong);
}
```

### 9g. Badge `.badge`

```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: 0.02em;
}

/* Accent badge */
.badge-accent {
  background: var(--color-accent-soft);
  color: var(--color-accent);
  border: 1px solid rgba(124, 92, 252, 0.2);
}

/* Success badge */
.badge-success {
  background: var(--color-success-soft);
  color: var(--color-success);
  border: 1px solid rgba(52, 211, 153, 0.2);
}

/* Error badge */
.badge-error {
  background: var(--color-error-soft);
  color: var(--color-error);
  border: 1px solid rgba(248, 113, 113, 0.2);
}
```

### 9h. Tab Toggle

```css
.tab-container {
  background: var(--color-bg-tertiary);
  border-radius: var(--radius-lg);
  padding: 4px;
  display: flex;
  gap: 4px;
}

.tab {
  padding: 6px 12px;
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  font-size: var(--text-md);
  font-weight: var(--weight-medium);
  transition: all var(--duration-normal) var(--ease-out);
  cursor: pointer;
  border: none;
  background: transparent;
}

.tab:hover {
  color: var(--color-text-primary);
}

.tab-active {
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  box-shadow: var(--shadow-sm);
  /* Active indicator: 2px accent underline */
  border-bottom: 2px solid var(--color-accent);
}
```

### 9i. Toast

```css
.toast {
  background: var(--color-bg-overlay);
  backdrop-filter: blur(8px);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-5);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  box-shadow: var(--shadow-md);
  border: 1px solid var(--color-border);
}

/* Left accent border variants */
.toast-success {
  border-left: 3px solid var(--color-success);
}

.toast-error {
  border-left: 3px solid var(--color-error);
}

.toast-info {
  border-left: 3px solid var(--color-accent);
}
```

### 9j. SQL Code Block (in chat messages)

```css
.sql-block {
  background: var(--color-bg-tertiary);
  border-radius: var(--radius-md);
  padding: 10px;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  line-height: 1.5;
  position: relative;
  margin-top: var(--space-2);
  overflow-x: auto;
}

/* Syntax highlighting (basic via CSS) */
.sql-block .keyword {
  color: var(--color-accent);
  font-weight: var(--weight-semibold);
}

.sql-block .string {
  color: var(--color-success);
}

.sql-block .number {
  color: var(--color-warning);
}

/* Copy button positioning */
.sql-block .copy-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  opacity: 0;
  transition: opacity var(--duration-normal);
}

.sql-block:hover .copy-btn {
  opacity: 1;
}
```

### 9k. Window Control Buttons

```css
.window-control {
  width: 40px;
  height: 52px; /* Full TopBar height */
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all var(--duration-normal) var(--ease-out);
}

.window-control:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.window-control:active {
  transform: scale(0.95);
}

/* Close button special hover */
.window-control-close:hover {
  background: #e81123;
  color: white;
}
```

### 9l. Table (Results Table)

```css
.results-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
  font-family: var(--font-mono);
}

/* Column headers */
.results-table th {
  background: var(--color-bg-tertiary);
  padding: var(--space-2) var(--space-3);
  text-align: left;
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-secondary);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 1;
}

/* Zebra striping */
.results-table tr:nth-child(odd) td {
  background: var(--color-bg-primary);
}

.results-table tr:nth-child(even) td {
  background: rgba(26, 26, 40, 0.5); /* Slightly lighter than primary */
}

/* Row hover */
.results-table tbody tr {
  transition: background var(--duration-fast);
}

.results-table tbody tr:hover td {
  background: var(--color-bg-hover);
}

/* Cells */
.results-table td {
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--color-border-subtle);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}
```

---

## 10. Backdrop / Overlay Specification

```css
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(12px);
  z-index: var(--z-modal);
}

.backdrop-welcome {
  backdrop-filter: blur(12px);
  z-index: var(--z-welcome);
}

.backdrop-settings {
  backdrop-filter: blur(8px); /* Slightly less — cards are less prominent */
  z-index: var(--z-modal);
}
```

**Note**: WelcomeModal uses 12px blur, SettingsScreen uses 8px blur. This is intentional — WelcomeModal is a fullscreen brand moment; SettingsScreen is a utility overlay.

---

## 11. Resize Handle (Panel Divider)

```css
[data-resize-handle] {
  background-color: var(--color-border);
  width: 8px;
  transition: background-color var(--duration-normal) var(--ease-out);
}

[data-resize-handle]:hover,
[data-resize-handle-active] {
  background-color: var(--color-accent);
}
```

---

## 12. Scrollbar Styling

```css
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-muted);
}

/* Thin scrollbar for narrow containers */
.scroll-thin::-webkit-scrollbar {
  width: 4px;
}
```

---

## 13. Focus Visible Ring (Accessibility)

```css
:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

/* Remove default focus ring — replaced by :focus-visible */
:focus {
  outline: none;
}
```

---

## 14. CSS Custom Properties Summary

All tokens live in `:root` and can be overridden at any scope.

```css
:root {
  /* === COLOR SYSTEM === */

  /* Backgrounds */
  --color-bg-primary:    #0a0a0f;
  --color-bg-secondary:  #12121a;
  --color-bg-tertiary:   #1a1a28;
  --color-bg-hover:      #22223a;
  --color-bg-active:     #2a2a45;
  --color-bg-overlay:    #0a0a0fcc;

  /* Chat bubbles */
  --color-chat-user:       #1e293b;
  --color-chat-assistant:   #1a1040;

  /* Surfaces */
  --color-surface:         #16162266;
  --color-surface-elevated: #1e1e30;

  /* Borders */
  --color-border:        #2a2a42;
  --color-border-subtle:  #1e1e32;
  --color-border-strong:  #3a3a5c;

  /* Text */
  --color-text-primary:   #eeeef0;
  --color-text-secondary: #9898b0;
  --color-text-muted:     #686880;
  --color-text-inverse:   #0a0a0f;

  /* Accent (Purple) */
  --color-accent:        #7c5cfc;
  --color-accent-hover:  #8e72ff;
  --color-accent-active: #6344e0;
  --color-accent-soft:   #7c5cfc1a;
  --color-accent-gradient: linear-gradient(135deg, #7c5cfc, #6344e0);

  /* Semantic */
  --color-success:      #34d399;
  --color-success-soft:  #34d39915;
  --color-error:        #f87171;
  --color-error-soft:   #f8717115;
  --color-warning:      #fbbf24;
  --color-warning-soft:  #fbbf2415;

  /* === TYPOGRAPHY === */
  --font-sans:  'Inter', system-ui, -apple-system, sans-serif;
  --font-mono:  'JetBrains Mono', 'Fira Code', monospace;

  --text-xs:   11px;
  --text-sm:   12.5px;
  --text-base: 14px;
  --text-md:   15px;
  --text-lg:   18px;
  --text-xl:   22px;
  --text-2xl:  28px;

  --weight-regular:  400;
  --weight-medium:   500;
  --weight-semibold: 600;
  --weight-bold:     700;
  --weight-extrabold: 800;

  --leading-tight:  1.2;
  --leading-snug:    1.3;
  --leading-normal:  1.5;
  --leading-relaxed: 1.6;

  /* === SPACING === */
  --space-1:  0.25rem;   /* 4px */
  --space-2:  0.5rem;    /* 8px */
  --space-3:  0.75rem;   /* 12px */
  --space-4:  1rem;      /* 16px */
  --space-5:  1.25rem;  /* 20px */
  --space-6:  1.5rem;   /* 24px */
  --space-8:  2rem;     /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */

  /* === BORDER RADIUS === */
  --radius-sm:   4px;
  --radius-md:   6px;
  --radius-lg:   8px;
  --radius-xl:   12px;
  --radius-2xl:  16px;
  --radius-full:  9999px;

  /* === SHADOWS === */
  --shadow-sm:     0 1px 2px rgba(0,0,0,0.3);
  --shadow-md:     0 4px 12px rgba(0,0,0,0.4);
  --shadow-lg:     0 8px 24px rgba(0,0,0,0.5);
  --shadow-xl:     0 16px 48px rgba(0,0,0,0.6);
  --shadow-accent: 0 4px 20px rgba(124, 92, 252, 0.1);

  /* === MOTION === */
  --duration-instant:  50ms;
  --duration-fast:     100ms;
  --duration-normal:   150ms;
  --duration-slow:     200ms;
  --duration-slower:   300ms;

  --ease-out:    cubic-bezier(0, 0, 0.2, 1);
  --ease-in:     cubic-bezier(0.4, 0, 1, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* === Z-INDEX === */
  --z-base:     0;
  --z-raised:   10;
  --z-dropdown: 40;
  --z-topbar:   40;
  --z-modal:    50;
  --z-toast:    100;
  --z-welcome:  60;
}
```

---

## 15. Implementation Notes

### Tailwind Integration

The existing `src/index.css` uses Tailwind's `@theme` block which already defines many of these tokens. The visual system defined here **aligns with and extends** that foundation. When updating `index.css`:

1. **Keep existing `@theme` block** — it maps Tailwind utilities to tokens
2. **Add missing tokens** as additional CSS custom properties
3. **Add the component specs** as CSS classes in `@layer components`

### Google Fonts

Fonts are already loaded via `@import` in `index.css`:
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
/* Add JetBrains Mono: */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');
```

### Migration Checklist

- [ ] Add JetBrains Mono font import
- [ ] Add all missing CSS custom properties to `:root`
- [ ] Add `.sql-block` component class
- [ ] Add `.tab-container` and `.tab` / `.tab-active` classes
- [ ] Add `.toast-info` variant
- [ ] Add `.card-interactive` variant
- [ ] Add `.window-control` and `.window-control-close` classes
- [ ] Update `.results-table` styles with zebra striping and hover
- [ ] Ensure `backdrop-filter` blur values match spec (12px WelcomeModal, 8px SettingsScreen)
- [ ] Add `prefers-reduced-motion` media query
- [ ] Update all component inline styles to use CSS classes per the migration plan

---

*This document defines the complete visual design system for MagicDB Phase 1. All values are implementation-ready.*
