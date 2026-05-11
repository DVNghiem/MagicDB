# CONVENTIONS.md — MagicDB Code Conventions

## 1. Naming Conventions

### TypeScript / React

| Construct | Convention | Example |
|-----------|------------|---------|
| Files (components) | PascalCase + `.tsx` | `MagicChat.tsx`, `QueryWorkspace.tsx` |
| Files (non-components) | kebab-case | `main.tsx`, `vite-env.d.ts` |
| React Components | PascalCase | `MagicChat`, `TopBar`, `WelcomeModal` |
| Interfaces / Types | PascalCase | `TableSchema`, `LlmResponse`, `QueryResult` |
| Props Interfaces | PascalCase + `Props` suffix | `MagicChatProps`, `TopBarProps` |
| Variables / Functions | camelCase | `isConnected`, `handleSend`, `onSqlChange` |
| State Setters | `set` + camelCase | `setShowWelcome`, `setIsConnected` |
| Event Handlers | `handle` + verb | `handleSend`, `handleClear`, `handleKeyDown` |
| Boolean Variables | `is` / `has` / `can` prefix | `isConnected`, `isConfigured`, `canSend` |

**Source:** `src/components/MagicChat.tsx:31`, `src/App.tsx:17`, `src/components/SettingsScreen.tsx:42`

### Rust

| Construct | Convention | Example |
|-----------|------------|---------|
| Files | snake_case | `commands.rs`, `db.rs`, `llm.rs`, `safety.rs` |
| Modules | snake_case | `mod commands;` in `lib.rs:1` |
| Structs / Enums | PascalCase | `AppState`, `DbConfig`, `TableSchema`, `LlmResponse` |
| Struct Fields | snake_case | `db_type`, `connection_string`, `api_key` |
| Functions | snake_case | `connect_database`, `fetch_schema`, `validate_sql` |
| Tauri Commands | snake_case | `test_connection`, `generate_sql` |
| Variables | snake_case | `pool`, `schema`, `chat_history` |

**Source:** `src-tauri/src/lib.rs`, `src-tauri/src/commands.rs`, `src-tauri/src/db.rs`

---

## 2. Code Patterns

### React Component Structure

Components follow a consistent pattern:

```typescript
// 1. Imports
import React, { useState, useRef, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { SomeIcon } from "lucide-react";

// 2. Interfaces (props first, then related types)
interface MagicChatProps {
    isConnected: boolean;
    isConfigured: boolean;
    onSqlGenerated: (sql: string) => void;
}

// 3. Component definition with explicit FC typing
export const MagicChat: React.FC<MagicChatProps> = ({
    isConnected,
    isConfigured,
    onSqlGenerated,
}) => {
    // 4. Local state
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // 5. Effects
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // 6. Event handlers (handle* prefix)
    const handleSend = async () => { ... };
    const handleClear = async () => { ... };

    // 7. Render
    return ( ... );
};
```

**Source:** `src/components/MagicChat.tsx:31-314`

### State Management

- **Local state:** `useState<T>()` for component-specific state
- **Props drilling:** State lifted to parent, passed down via props
- **Backend communication:** `invoke<T>(command, params)` from `@tauri-apps/api/core`
- **No global state library detected** — app state lives in Rust backend via `AppState`

### CSS / Styling Pattern

Two-layer approach:
1. **CSS custom properties** for design tokens (defined in `src/index.css:4-28`)
2. **Inline styles** for component-specific dynamic styles
3. **CSS classes** for reusable static components (`.btn-primary`, `.input-field`, `.badge`)

Example inline style with dynamic value:
```typescript
<div style={{
    height: "100%",
    display: "flex",
    flexDirection: "column",
    background: "var(--color-bg-primary)",
}} />
```

**Source:** `src/index.css:80-354`, `src/components/MagicChat.tsx:106-113`

### Rust Module Organization

```
lib.rs          — App entry, plugin setup, invoke handler registration
commands.rs     — Tauri command handlers (DB, LLM, chat operations)
db.rs           — Database connection, schema fetching, query execution
llm.rs          — LLM provider clients (OpenAI-compatible, Anthropic, Gemini)
safety.rs       — SQL validation (blocks non-SELECT statements)
state.rs        — AppState struct (shared mutable state via Mutex)
main.rs         — Minimal entry point (calls lib::run)
```

**Source:** `src-tauri/src/lib.rs:1-28`

### Rust Async Pattern

```rust
// Tauri command returns Result<T, String> for JS interop
#[tauri::command]
pub async fn connect_database(
    db_type: String,
    connection_string: String,
    state: State<'_, AppState>,
) -> Result<Vec<TableSchema>, String> {
    let pool = db::connect(&config).await.map_err(|e: anyhow::Error| e.to_string())?;
    // ...
    Ok(schema)
}
```

**Source:** `src-tauri/src/commands.rs:26-48`

### Error Propagation Pattern

Rust errors are converted to `String` at the Tauri boundary:

```rust
db::connect(&config).await.map_err(|e: anyhow::Error| e.to_string())?
```

**Source:** `src-tauri/src/commands.rs:37`

---

## 3. Error Handling

### TypeScript / React

- Try/catch for async operations
- Errors caught and displayed in UI (e.g., error messages in chat, form validation)
- Errors converted via `String(e)` before display

```typescript
try {
    const result = await invoke<QueryResult>("execute_sql", { sql: query });
    setResults(result);
} catch (e) {
    setError(String(e));
}
```

**Source:** `src/components/QueryWorkspace.tsx:48-55`

### Rust

- `anyhow::Result<T>` for library-style error handling
- Custom error messages via `anyhow!("description")`
- No custom error types defined
- Error conversion to `String` at Tauri command boundary

```rust
use anyhow::{anyhow, Result};

// Validation
if statements.is_empty() {
    return Err(anyhow!("No SQL statement found"));
}

// Propagation
.map_err(|e| anyhow!("Failed to call LLM API: {}", e))?
```

**Source:** `src-tauri/src/safety.rs:1-64`, `src-tauri/src/llm.rs:1`

---

## 4. Logging

### Rust

- `env_logger` crate present but **not initialized** at runtime
- `log` crate macros available (`log::info!`, `log::error!`, `log::debug!`)
- No `env_logger::init()` call found in `main.rs` or `lib.rs`

**Source:** `src-tauri/Cargo.toml:27`, `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`

### React

- No `console.log` statements found in source files
- Error display via UI components (not browser console)

---

## 5. API Conventions

### Tauri Command Naming (snake_case)

All commands follow `verb_noun` pattern:

| Command | Parameters | Return |
|---------|------------|--------|
| `test_connection` | `db_type`, `connection_string` | `Result<String, String>` |
| `connect_database` | `db_type`, `connection_string` | `Result<Vec<TableSchema>, String>` |
| `disconnect_database` | — | `Result<(), String>` |
| `get_schema` | — | `Result<Vec<TableSchema>, String>` |
| `save_llm_config` | `provider`, `model`, `api_key` | `Result<(), String>` |
| `generate_sql` | `prompt` | `Result<LlmResponse, String>` |
| `execute_sql` | `sql` | `Result<QueryResult, String>` |
| `chat_message` | `message` | `Result<LlmResponse, String>` |
| `clear_chat` | — | `Result<(), String>` |

**Source:** `src-tauri/src/lib.rs:15-25`

### Request/Response Shape (Frontend)

```typescript
// Typed response interface matching Rust struct
interface LlmResponse {
    sql: string;
    explanation: string;
}

interface QueryResult {
    columns: string[];
    rows: (string | number | boolean | null)[][];
    row_count: number;
    execution_time_ms: number;
}

interface TableSchema {
    table_name: string;
    columns: { column_name: string; data_type: string; is_nullable: boolean }[];
}
```

**Source:** `src/components/MagicChat.tsx:12-15`, `src/components/QueryWorkspace.tsx:17-22`

### Frontend Invoke Pattern

```typescript
const result = await invoke<LlmResponse>("generate_sql", { prompt: userMessage });
```

**Source:** `src/components/MagicChat.tsx:58`

---

## 6. Database Conventions

### Supported Databases

PostgreSQL, MySQL, SQLite via `sqlx` with `AnyPool` (universal driver).

**Source:** `src-tauri/src/db.rs:1-71`

### Schema Naming

```rust
pub struct TableSchema {
    pub table_name: String,
    pub columns: Vec<ColumnSchema>,
}

pub struct ColumnSchema {
    pub column_name: String,
    pub data_type: String,
    pub is_nullable: bool,
}
```

**Source:** `src-tauri/src/db.rs:14-25`

### Query Result Shape

```rust
pub struct QueryResult {
    pub columns: Vec<String>,
    pub rows: Vec<Vec<serde_json::Value>>,  // JSON values for cross-type compatibility
    pub row_count: usize,
    pub execution_time_ms: u64,
}
```

**Source:** `src-tauri/src/db.rs:27-33`

---

## 7. Testing Conventions

**No test framework detected** in `package.json` or `Cargo.toml`.

However, Rust source includes inline unit tests using standard `#[cfg(test)]` pattern:

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_select_allowed() {
        assert!(validate_sql("SELECT * FROM users").is_ok());
    }

    #[test]
    fn test_insert_blocked() {
        assert!(validate_sql("INSERT INTO users (name) VALUES ('test')").is_err());
    }
}
```

**Source:** `src-tauri/src/safety.rs:94-155`

---

## 8. Git Conventions

### Commit Messages

Only 2 commits exist — no established convention:

```
c259233 Init Application
cf0bdb6 Initial commit
```

### Branch Naming

Not established (no additional branches observed).

---

## Summary

| Category | Status |
|----------|--------|
| Naming (TS) | camelCase vars, PascalCase types/components, kebab-case files |
| Naming (Rust) | snake_case functions/structs, PascalCase types |
| Component Pattern | Functional React with explicit `React.FC<Props>` |
| State Management | Props drilling + Tauri backend state |
| Error Handling | try/catch in TS, anyhow::Result in Rust |
| Logging | Log crate present but not initialized |
| API (Tauri) | snake_case commands, `Result<T, String>` responses |
| Database | sqlx AnyPool, JSON value serialization |
| Testing | No test framework detected |
| Git Conventions | Not established |
