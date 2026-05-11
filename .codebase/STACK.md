# STACK.md — MagicDB Technology Stack

## 1. Language(s) & Version

| Language | Version | Source |
|----------|---------|--------|
| TypeScript | 5.8.3 | `package.json` |
| Rust | 1.93.1 | `rustc --version` |

## 2. Framework(s)

| Framework | Version | Purpose |
|-----------|---------|---------|
| React | 19.1.0 | Frontend UI library |
| Tauri | 2 | Desktop application framework (Rust backend) |
| Vite | 7.0.4 | Frontend build tool and dev server |

## 3. Key Dependencies

### Frontend (from `package.json`)

**UI Components:**
- `@radix-ui/react-dialog`: ^1.1.15
- `@radix-ui/react-dropdown-menu`: ^2.1.16
- `@radix-ui/react-select`: ^2.2.6
- `@radix-ui/react-separator`: ^1.1.8
- `@radix-ui/react-slot`: ^1.2.4
- `@radix-ui/react-tabs`: ^1.1.13
- `@radix-ui/react-tooltip`: ^1.2.8

**Tauri Plugins:**
- `@tauri-apps/api`: ^2
- `@tauri-apps/plugin-opener`: ^2
- `@tauri-apps/plugin-store`: ^2.4.2

**React Ecosystem:**
- `react`: ^19.1.0
- `react-dom`: ^19.1.0
- `react-resizable-panels`: ^4.7.1

**Styling:**
- `tailwindcss`: ^4.2.1
- `tailwind-merge`: ^3.5.0
- `class-variance-authority`: ^0.7.1
- `clsx`: ^2.1.1

**Icons & Notifications:**
- `lucide-react`: ^0.577.0
- `sonner`: ^2.0.7

### Backend/Rust (from `src-tauri/Cargo.toml`)

- `tauri`: 2 (with no additional features)
- `tauri-plugin-opener`: 2
- `tauri-plugin-store`: 2
- `serde`: 1 (with derive feature)
- `serde_json`: 1
- `tokio`: 1 (with full features)
- `sqlx`: 0.8 (with runtime-tokio, tls-rustls, postgres, mysql, sqlite, any)
- `sqlparser`: 0.52
- `reqwest`: 0.12 (with json feature)
- `anyhow`: 1
- `log`: 0.4
- `env_logger`: 0.11

## 4. Build Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Vite | 7.0.4 | Frontend bundler and dev server |
| `@tauri-apps/cli` | ^2 | Tauri CLI for building desktop app |
| TypeScript | ~5.8.3 | TypeScript compiler (tsc) |
| `tsc && vite build` | — | Build command in `package.json` |

## 5. Test Frameworks

**Not found** — No test framework detected in `package.json` or `Cargo.toml`.

## 6. Dev/Infra Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Tailwind CSS Vite Plugin | ^4.2.1 | CSS framework integration |
| `@vitejs/plugin-react` | ^4.6.0 | React support for Vite |
| TypeScript (`tsconfig.json`) | ES2020 target, strict mode enabled | Linting/type checking |

## 7. Runtime Environment

| Runtime | Version |
|---------|---------|
| Node.js | v24.13.1 |
| npm | 11.8.0 |
| Rust | 1.93.1 |

## 8. Package Manager

| Package Manager | Used For |
|-----------------|----------|
| npm | Frontend TypeScript/React dependencies |
| Cargo | Rust dependencies (src-tauri/) |
