# MagicDB Project Structure

## 1. Directory Layout

| Path | Purpose |
|------|---------|
| `/` | Root project directory (Tauri monorepo) |
| `src/` | React TypeScript frontend source |
| `src-tauri/` | Rust backend (Tauri desktop shell) |
| `public/` | Static assets served as-is (SVG icons) |
| `node_modules/` | npm dependencies |
| `dist/` | Build output (frontend production build) |
| `.vscode/` | VS Code workspace configuration |
| `.git/` | Git repository |

## 2. Source Code Organization

### Frontend (`src/`)

| File | Purpose |
|------|---------|
| `src/main.tsx` | React entry point |
| `src/App.tsx` | Root React component |
| `src/index.css` | Global styles (Tailwind) |
| `src/vite-env.d.ts` | Vite TypeScript declarations |
| `src/assets/` | Static assets (SVG logos) |
| `src/components/` | React UI components (see below) |

**React Components (`src/components/`):**

| File | Purpose |
|------|---------|
| `MagicChat.tsx` | Natural language chat interface |
| `QueryWorkspace.tsx` | SQL query workspace with results |
| `SettingsScreen.tsx` | LLM and DB configuration UI |
| `TopBar.tsx` | Application top bar |
| `WelcomeModal.tsx` | First-launch welcome dialog |

### Rust Backend (`src-tauri/src/`)

| File | Purpose |
|------|---------|
| `main.rs` | Binary entry point (5 lines); calls `magicdb_lib::run()` |
| `lib.rs` | Tauri app builder; registers plugins, state, and command handlers |
| `commands.rs` | All Tauri invoke handlers (8 commands) |
| `db.rs` | Database connection, schema introspection, query execution |
| `llm.rs` | LLM provider clients (OpenAI-compatible, Anthropic, Gemini) and prompt logic |
| `safety.rs` | SQL safety validation (blocks non-SELECT statements) |
| `state.rs` | Shared application state (`AppState` struct with Mutex-wrapped fields) |

## 3. Config Files

| File | Purpose |
|------|---------|
| `package.json` | npm dependencies and scripts (React/Tauri frontend) |
| `tsconfig.json` | TypeScript compiler configuration |
| `tsconfig.node.json` | TypeScript config for Node files (Vite config) |
| `vite.config.ts` | Vite bundler configuration with React and Tailwind plugins |
| `src-tauri/Cargo.toml` | Rust crate dependencies and metadata |
| `src-tauri/tauri.conf.json` | Tauri application configuration (window, bundle, CSP) |
| `src-tauri/build.rs` | Tauri build script |
| `src-tauri/capabilities/default.json` | Tauri permissions for the main window |
| `.gitignore` | Git ignore rules |

**No `.env` files found.** LLM API keys and database credentials are configured at runtime via the Settings UI and persisted with `@tauri-apps/plugin-store`.

## 4. Test Organization

**No dedicated test files or test directories found.** No files matching patterns:
- `*.test.*`, `*.spec.*`, `test*`, `tests*`

The Rust backend has **inline unit tests** in `src-tauri/src/safety.rs` (lines 94–155) using `#[cfg(test)]` and `#[test]` attributes. These tests cover SQL safety validation.

## 5. Asset/Resource Locations

| Location | Contents |
|----------|----------|
| `public/` | Static SVG assets: `tauri.svg`, `vite.svg` |
| `src/assets/` | React SVG assets: `react.svg` |
| `src-tauri/icons/` | Desktop app icons (32px, 128px, 128px@2x, .icns, .ico) |

**No migrations, no SQL seed files, no templates found.**

## 6. Entry Points

| File | Type | Purpose |
|------|------|---------|
| `src/main.tsx` | TypeScript | React application entry point |
| `src-tauri/src/main.rs` | Rust | Rust binary entry point; calls `magicdb_lib::run()` |
| `src-tauri/src/lib.rs` | Rust | Library entry point; `pub fn run()` initializes Tauri app |

**Frontend build:**
- `npm run dev` → `vite` dev server at `http://localhost:1420`
- `npm run build` → TypeScript compile + Vite build to `dist/`

**Desktop app:**
- `npm run tauri dev` → Starts Vite + Tauri desktop shell
- `npm run tauri build` → Production desktop bundle

## 7. Package/Module Structure

### npm Packages (Frontend)

Key dependencies:
- `react: ^19.1.0`, `react-dom: ^19.1.0` — UI framework
- `@tauri-apps/api: ^2` — Tauri IPC bridge
- `@tauri-apps/plugin-store: ^2` — Persistent settings storage
- `@radix-ui/*` — Headless UI components (Dialog, Dropdown, Select, etc.)
- `tailwindcss: ^4.2.1` — Styling
- `lucide-react: ^0.577.0` — Icons
- `sonner: ^2.0.7` — Toast notifications
- `react-resizable-panels: ^4.7.1` — Resizable panel layout

### Rust Crates (`src-tauri/`)

The Cargo workspace contains a single crate `magicdb` (with a `magicdb_lib` library target).

Key dependencies:
- `tauri: 2` — Desktop framework
- `sqlx: 0.8` — Async database client (PostgreSQL, MySQL, SQLite, Any)
- `sqlparser: 0.52` — SQL parsing and validation
- `tokio: 1` (full) — Async runtime
- `reqwest: 0.12` — HTTP client for LLM API calls
- `serde: 1` + `serde_json: 1` — Serialization
- `anyhow: 1` — Error handling
- `log: 0.4`, `env_logger: 0.11` — Logging

**Module dependency graph (inferred):**
```
commands.rs  →  db.rs, llm.rs, safety.rs, state.rs
lib.rs      →  commands.rs, state.rs
main.rs     →  lib.rs
```

**Module exports (lib.rs):**
- `commands` — all Tauri command handlers
- `db` — database operations
- `llm` — LLM provider integration
- `safety` — SQL validation
- `state` — `AppState` shared state
