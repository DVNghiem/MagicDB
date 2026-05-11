# MagicDB Architecture

## 1. System Overview

MagicDB is a desktop application that translates natural language queries into SQL, executes read-only database queries, and displays results in a local interface. It acts as a middle layer between the user and their database, using LLM APIs to generate context-aware SQL from natural language.

### Purpose
- Query databases using natural language (English and Vietnamese)
- Execute read-only SQL queries safely
- Multi-turn query refinement via chat interface
- Export query results as CSV

### Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **Desktop Runtime**: Tauri v2
- **Backend**: Rust, tokio, sqlx, sqlparser, reqwest
- **Settings Storage**: @tauri-apps/plugin-store

---

## 2. Component Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        MagicDB Desktop App                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────┐         ┌──────────────────────────┐ │
│  │    React Frontend    │         │     Rust Backend          │ │
│  │   (src/ directory)   │◄───────►│  (src-tauri/src/)        │ │
│  │                      │  Tauri  │                          │ │
│  │  ┌────────────────┐  │ Invoke  │  ┌────────────────────┐  │ │
│  │  │ TopBar        │  │         │  │ commands.rs         │  │ │
│  │  │ MagicChat     │  │         │  │ - test_connection  │  │ │
│  │  │ QueryWorkspace│  │         │  │ - connect_database │  │ │
│  │  │ SettingsScreen│  │         │  │ - disconnect_db    │  │ │
│  │  └────────────────┘  │         │  │ - get_schema      │  │ │
│  │                      │         │  │ - generate_sql    │  │ │
│  │                      │         │  │ - execute_sql     │  │ │
│  │                      │         │  │ - chat_message    │  │ │
│  │                      │         │  └────────┬─────────┘  │ │
│  │                      │         │           │            │ │
│  │                      │         │  ┌────────▼─────────┐  │ │
│  │                      │         │  │ db.rs            │  │ │
│  │                      │         │  │ - connect()      │  │ │
│  │                      │         │  │ - fetch_schema() │  │ │
│  │                      │         │  │ - execute_query()│  │ │
│  │                      │         │  └────────┬─────────┘  │ │
│  │                      │         │           │            │ │
│  │                      │         │  ┌────────▼─────────┐  │ │
│  │                      │         │  │ llm.rs          │  │ │
│  │                      │         │  │ - generate_sql() │  │ │
│  │                      │         │  │ - chat()         │  │ │
│  │                      │         │  └────────┬─────────┘  │ │
│  │                      │         │           │            │ │
│  │                      │         │  ┌────────▼─────────┐  │ │
│  │                      │         │  │ safety.rs       │  │ │
│  │                      │         │  │ - validate_sql()│  │ │
│  │                      │         │  └────────┬─────────┘  │ │
│  │                      │         │           │            │ │
│  │                      │         │  ┌────────▼─────────┐  │ │
│  │                      │         │  │ state.rs        │  │ │
│  │                      │         │  │ - AppState      │  │ │
│  │                      │         │  └─────────────────┘  │ │
│  └──────────────────────┘         └──────────────────────────┘ │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              External Services                            │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌───────────────┐    │   │
│  │  │ OpenAI API  │ │ Anthropic    │ │ Google Gemini │    │   │
│  │  │ (OpenAI-    │ │ (Claude)     │ │               │    │   │
│  │  │ compatible) │ │              │ │               │    │   │
│  │  └──────────────┘ └──────────────┘ └───────────────┘    │   │
│  │  ┌──────────────┐ ┌──────────────┐                       │   │
│  │  │ DeepSeek    │ │ Groq         │                       │   │
│  │  └──────────────┘ └──────────────┘                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Database Connections                         │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌───────────────┐    │   │
│  │  │ PostgreSQL  │ │ MySQL       │ │ SQLite        │    │   │
│  │  └──────────────┘ └──────────────┘ └───────────────┘    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Module Responsibilities

| Module | File | Responsibility |
|--------|------|----------------|
| Commands | `commands.rs` | Tauri command handlers - entry points for frontend |
| Database | `db.rs` | Connection pooling, schema introspection, query execution |
| LLM | `llm.rs` | Provider API clients (OpenAI-compatible, Anthropic, Gemini) |
| Safety | `safety.rs` | SQL validation - blocks non-SELECT statements |
| State | `state.rs` | In-memory app state (pool, schema, chat history) |

---

## 3. Data Flow

### Flow 1: Initial Setup

```
User → SettingsScreen (React)
         │
         ├──► invoke("save_llm_config") ──► commands.rs::save_llm_config()
         │                                    └──► AppState.llm_config
         │
         └──► invoke("connect_database") ──► commands.rs::connect_database()
                                              ├──► db.rs::connect()
                                              │     └──► sqlx::AnyPool (PostgreSQL/MySQL/SQLite)
                                              ├──► db.rs::fetch_schema()
                                              │     └──► information_schema queries
                                              └──► AppState.pool, AppState.schema
```

### Flow 2: Natural Language to SQL

```
User input (MagicChat)
         │
         └──► invoke("generate_sql")
               ├──► commands.rs::generate_sql()
               │     ├──► Retrieve AppState.llm_config
               │     ├──► Retrieve AppState.schema
               │     ├──► Retrieve AppState.chat_history
               │     └──► llm.rs::generate_sql()
               │           ├──► build_system_prompt() - embeds schema
               │           ├──► call_openai_compatible() / call_anthropic() / call_gemini()
               │           │     └──► HTTP POST to LLM API
               │           └──► parse_llm_response()
               │
               ├──► safety.rs::validate_sql()
               │     └──► sqlparser::Parser - blocks non-SELECT
               │
               ├──► Store in AppState.current_sql
               └──► Return LlmResponse { sql, explanation }
```

### Flow 3: Query Execution

```
User clicks Execute
         │
         └──► invoke("execute_sql", { sql })
               ├──► commands.rs::execute_sql()
               │     ├──► safety.rs::validate_sql()
               │     ├──► Retrieve AppState.pool
               │     └──► db.rs::execute_query()
               │           ├──► sqlx::query(sql).fetch_all()
               │           └──► QueryResult { columns, rows, row_count, execution_time_ms }
               │
               └──► Return QueryResult to React
```

### Flow 4: Multi-turn Refinement

```
User sends follow-up message
         │
         └──► invoke("chat_message")
               ├──► commands.rs::chat_message()
               │     ├──► Retrieve all state
               │     ├──► llm.rs::chat()
               │     │     └──► generate_sql() with current SQL injected
               │     ├──► safety.rs::validate_sql()
               │     └──► Update AppState.chat_history, AppState.current_sql
               │
               └──► Return LlmResponse
```

---

## 4. Key Interfaces / APIs

### Tauri Commands (Rust Backend API)

All commands are invoked from React via `invoke()` from `@tauri-apps/api/core`.

| Command | Parameters | Returns | Location |
|---------|------------|---------|----------|
| `test_connection` | `db_type: String`, `connection_string: String` | `Result<String, String>` | `commands.rs:10` |
| `connect_database` | `db_type: String`, `connection_string: String` | `Result<Vec<TableSchema>, String>` | `commands.rs:27` |
| `disconnect_database` | — | `Result<(), String>` | `commands.rs:52` |
| `get_schema` | — | `Result<Vec<TableSchema>, String>` | `commands.rs:66` |
| `save_llm_config` | `provider: String`, `model: String`, `api_key: String` | `Result<(), String>` | `commands.rs:73` |
| `generate_sql` | `prompt: String` | `Result<LlmResponse, String>` | `commands.rs:89` |
| `execute_sql` | `sql: String` | `Result<QueryResult, String>` | `commands.rs:135` |
| `chat_message` | `message: String` | `Result<LlmResponse, String>` | `commands.rs:151` |
| `clear_chat` | — | `Result<(), String>` | `commands.rs:198` |

### Data Types

```typescript
interface TableSchema {
  table_name: string;
  columns: { column_name: string; data_type: string; is_nullable: boolean }[];
}

interface LlmResponse {
  sql: string;
  explanation: string;
}

interface QueryResult {
  columns: string[];
  rows: serde_json.Value[][];
  row_count: number;
  execution_time_ms: number;
}
```

### LLM Provider APIs

| Provider | API Endpoint | Auth Header | Format |
|----------|-------------|-------------|--------|
| OpenAI | `https://api.openai.com/v1/chat/completions` | `Bearer` | OpenAI compatible |
| DeepSeek | `https://api.deepseek.com/v1/chat/completions` | `Bearer` | OpenAI compatible |
| Groq | `https://api.groq.com/openai/v1/chat/completions` | `Bearer` | OpenAI compatible |
| Anthropic | `https://api.anthropic.com/v1/messages` | `x-api-key` | Anthropic format |
| Gemini | `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` | Query param `?key=` | Gemini format |

---

## 5. Data Stores

### Local Storage
- **Type**: Tauri Store plugin (`@tauri-apps/plugin-store`)
- **File**: `settings.json` (stored in app data directory)
- **Contents**:
  - `provider` - LLM provider name
  - `model` - Model name
  - `apiKey` - API key
  - `dbType` - Database type
  - `connectionString` - Database connection string

### In-Memory State (Rust)
- **File**: `state.rs`
- **Structure**: `AppState` struct with Mutex-wrapped fields

```rust
pub struct AppState {
    pub pool: Mutex<Option<AnyPool>>,           // Database connection pool
    pub schema: Mutex<Vec<TableSchema>>,        // Cached schema
    pub db_type: Mutex<String>,                 // Current DB type
    pub llm_config: Mutex<Option<LlmConfig>>,   // LLM configuration
    pub chat_history: Mutex<Vec<ChatMessage>>, // Conversation history
    pub current_sql: Mutex<Option<String>>,     // Most recent SQL
}
```

### Database Connections
- **Type**: sqlx `AnyPool` (generic connection pool)
- **Supported**: PostgreSQL, MySQL, SQLite
- **Max connections**: 5 (configured in `db.rs:65`)

---

## 6. Authentication / Authorization

### Database Authentication
- Credentials passed via connection string at connection time
- Connection string stored in local settings file (not encrypted in current implementation)
- Read-only access enforced by SQL safety validation

### LLM API Authentication
- API keys stored locally in `settings.json`
- Keys sent directly to LLM provider APIs (not proxied)
- Supported auth methods:
  - OpenAI-compatible: `Authorization: Bearer {api_key}`
  - Anthropic: `x-api-key: {api_key}`
  - Gemini: `?key={api_key}` query parameter

### Security Model (SQL Safety)
- **File**: `safety.rs`
- **Allowed**: `SELECT`, `EXPLAIN`, `SHOW TABLES`, `SHOW COLUMNS`, `SHOW CREATE`
- **Blocked**: `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, `CREATE`, `GRANT`, `REVOKE`, `EXEC`, `EXECUTE`
- **Validation method**: `sqlparser::Parser` parses SQL, plus keyword pattern matching

---

## 7. Configuration

### Configuration File
- **Storage**: Tauri Store plugin (`settings.json`)
- **Default path**: App data directory
- **Loaded**: On app startup via `App.tsx` `useEffect`

### Settings Schema

```typescript
interface Settings {
  provider: string;        // "openai" | "anthropic" | "google" | "deepseek" | "groq"
  model: string;           // Provider-specific model name
  apiKey: string;         // API key for LLM provider
  dbType: string;         // "postgresql" | "mysql" | "sqlite"
  connectionString: string; // Database connection string
}
```

### Supported Database Connection Formats

| Database | Format |
|----------|--------|
| PostgreSQL | `postgres://user:password@host:5432/dbname` or `user:password@host:5432/dbname` |
| MySQL | `mysql://user:password@host:3306/dbname` or `user:password@host:3306/dbname` |
| SQLite | `/absolute/path/to/database.db` or `sqlite:///absolute/path/to/database.db` |

### Supported LLM Models (by provider)

| Provider | Example Models |
|----------|----------------|
| OpenAI | `gpt-4o`, `gpt-4o-mini`, `gpt-4-turbo` |
| Anthropic | `claude-sonnet-4-20250514`, `claude-3-5-sonnet-20241022` |
| Google | `gemini-2.0-flash`, `gemini-1.5-pro` |
| DeepSeek | `deepseek-chat`, `deepseek-coder` |
| Groq | `llama-3.1-70b-versatile`, `mixtral-8x7b-32768` |

### CSP Configuration
- **File**: `tauri.conf.json`
- **Allowed connect destinations**:
  - `https://api.openai.com`
  - `https://api.anthropic.com`
  - `https://generativelanguage.googleapis.com`
  - `https://api.deepseek.com`
  - `https://api.groq.com`
  - `ipc: http://ipc.localhost`
