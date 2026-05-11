# CONCERNS.md — MagicDB Codebase Concerns

## 1. Known Issues

**Not found** — No TODO, FIXME, HACK, or XXX comments found in the codebase. No issue tracker or known bugs documentation found.

---

## 2. Technical Debt

### N+1 Query Problem in Schema Fetching
**File:** `src-tauri/src/db.rs`  
**Lines:** 84-118 (PostgreSQL), 121-156 (MySQL), 158-190 (SQLite)

```rust
// fetch_postgres_schema iterates through each table and runs a separate query
for row in &table_rows {
    let table_name: String = row.get("table_name");
    let col_rows: Vec<AnyRow> = sqlx::query(
        "SELECT column_name::text, data_type::text, ... WHERE table_name = $1"
    )
    .bind(&table_name)
    .fetch_all(pool)
    .await?;
    // ... builds TableSchema for each table
}
```

This pattern executes N+1 queries (1 for tables, N for columns). For databases with many tables, this causes noticeable latency during `connect_database`.

**Suggested fix:** Fetch all columns in a single query with a JOIN or `WHERE table_name IN (...)`.

---

### Heavy Use of `.unwrap()` on Mutex Locks
**File:** `src-tauri/src/commands.rs`  
**Lines:** 43-45, 53, 57-60, 67, 79, 96, 100, 105, 115, 119, 139, 158, 162-164, 180, 182, 199-200

```rust
*state.pool.lock().unwrap() = Some(pool);
*state.schema.lock().unwrap() = schema.clone();
```

While mutex poisoning is rare in practice, this pattern bypasses Rust's error handling conventions. If a thread panics while holding the lock, subsequent `.lock()` calls will return `PoisonError`. The code treats this as a fatal condition rather than handling it gracefully.

**Note:** `lib.rs:27` uses `.expect()` on the Tauri runner, which is acceptable for application initialization.

---

### No Test Framework
**Source:** `package.json`, `Cargo.toml`

No testing framework detected. Frontend has no test script, Rust backend has `safety.rs` tests (`src-tauri/src/safety.rs:94-155`) but no test runner configured in CI.

---

## 3. Security Concerns

### API Key and Credentials Stored in Plaintext
**Files:** `src/components/SettingsScreen.tsx`, `src-tauri/src/llm.rs`

The LLM API key and database connection string are stored via Tauri's `plugin-store` in `settings.json` without encryption:

```rust
// src-tauri/src/llm.rs:10
pub struct LlmConfig {
    pub provider: String,
    pub model: String,
    pub api_key: String,  // stored in plaintext
}
```

The store file is a simple JSON file on disk. Anyone with file access to the app data directory can read these credentials.

**CSP Mitigations present:** `tauri.conf.json:25` restricts `connect-src` to specific LLM provider domains, limiting exfiltration vectors.

---

### Weak String Literal Detection in SQL Safety
**File:** `src-tauri/src/safety.rs`  
**Lines:** 83-92

```rust
fn is_in_string_literal(sql: &str, keyword: &str) -> bool {
    if let Some(pos) = sql.find(keyword) {
        let before = &sql[..pos];
        let single_quotes = before.matches('\'').count();
        // If odd number of quotes before, we're inside a string
        single_quotes % 2 != 0
    } else {
        false
    }
}
```

This function only counts single quotes and assumes odd count = inside string. It does **not** account for:
- Backslash escaping (`\'`)
- SQL Server-style string escaping (`''`)
- MySQL-style string escaping
- Commented-out keywords in `/* ... */` or `--` comments
- Keywords inside identifiers (backtick-quoted in MySQL)

A malicious prompt could potentially bypass keyword detection using these patterns.

---

### Connection String Credentials Visible in Placeholder
**File:** `src/components/SettingsScreen.tsx`  
**Lines:** 37-39

```typescript
const DB_TYPES = [
    { id: "postgresql", name: "PostgreSQL", placeholder: "postgres://user:password@localhost:5432/dbname" },
    // ...
];
```

The placeholder text contains a realistic-looking credential pattern (`user:password`). While this is UI copy, it could be confused for an actual credential format.

---

### No Rate Limiting on LLM API Calls
**File:** `src-tauri/src/llm.rs`

The `generate_sql` and `chat` functions call external LLM APIs with no rate limiting. A user could rapidly spam requests, causing:
- Unnecessary API costs
- Potential API key exhaustion
- LLM provider rate limit penalties

---

## 4. Performance Concerns

### No Query Timeout
**File:** `src-tauri/src/db.rs`  
**Lines:** 193-195

```rust
pub async fn execute_query(pool: &AnyPool, sql: &str) -> Result<QueryResult> {
    let start = Instant::now();
    let rows: Vec<AnyRow> = sqlx::query(sql).fetch_all(pool).await?;
```

`fetch_all` will wait indefinitely for results. A `SELECT * FROM huge_table` with no limit could cause:
- Memory exhaustion
- UI freeze
- Pool exhaustion if called multiple times

**Suggested fix:** Add a timeout via `sqlx::query(sql).fetch_all(timeout(pool, Duration::from_secs(30)))`.

---

### Limited Connection Pool Size
**File:** `src-tauri/src/db.rs`  
**Line:** 64-65

```rust
let pool = AnyPoolOptions::new()
    .max_connections(5)
```

Maximum 5 connections may be insufficient for concurrent queries. Desktop apps typically have low concurrency needs, but this limits parallelism.

---

### No Result Pagination
**File:** `src/components/QueryWorkspace.tsx`  
**Lines:** 224-345

All query results are loaded into memory and rendered as a table. For large result sets (10,000+ rows), this causes:
- High memory usage
- Slow DOM rendering
- Poor UI responsiveness

---

### Inefficient CSV Export
**File:** `src/components/QueryWorkspace.tsx`  
**Lines:** 68-92

```typescript
const rows = results.rows
    .map((row) =>
        row.map((val) => { ... }).join(",")
    ).join("\n");
```

Creates intermediate strings in a loop. For large result sets, use a `StringBuilder` pattern or streaming.

---

## 5. Scalability Issues

### In-Memory State with No Persistence
**File:** `src-tauri/src/state.rs`  
**Lines:** 8-15

```rust
pub struct AppState {
    pub pool: Mutex<Option<AnyPool>>,
    pub schema: Mutex<Vec<TableSchema>>,
    pub db_type: Mutex<String>,
    pub llm_config: Mutex<Option<LlmConfig>>,
    pub chat_history: Mutex<Vec<ChatMessage>>,   // lost on app restart
    pub current_sql: Mutex<Option<String>>,
}
```

Chat history is not persisted across sessions. Only LLM config and DB connection settings are saved to `settings.json`.

---

### Single Database Connection Pool
The app connects to one database at a time. No support for:
- Multiple simultaneous database connections
- Connection switching without full reconnect
- Read replica routing

---

## 6. Dependency Risks

### SQL Parser Version
**File:** `src-tauri/Cargo.toml`  
**Line:** 23

```
sqlparser = "0.52"
```

**Risk:** `sqlparser` is used for SQL safety validation. A parser vulnerability could allow malicious SQL to bypass detection. Monitor for security advisories.

### HTTP Client Version
**File:** `src-tauri/Cargo.toml`  
**Line:** 24

```
reqwest = { version = "0.12", features = ["json"] }
```

**Risk:** `reqwest` handles API calls to LLM providers. Outdated version could have HTTP request smuggling or redirect vulnerabilities.

### Frontend Dependencies
**Source:** `package.json`

Most frontend dependencies use caret (`^`) versioning which allows minor/patch updates. While this provides security patches, it also introduces risk of unexpected breaking changes. Recent versions observed (React 19.1.0, Tailwind 4.2.1) are relatively new stacks.

---

## 7. Operational Concerns

### No Structured Logging
**File:** `src-tauri/src/lib.rs`

The project includes `log = "0.4"` and `env_logger = "0.11"` in `Cargo.toml` but neither is initialized or used anywhere in the codebase. There is zero visibility into:
- Database connection events
- LLM API call failures
- SQL execution errors
- Application startup/shutdown

### No Health Check or Startup Verification
**File:** `src-tauri/src/lib.rs`

No health check endpoint or startup verification. The `test_connection` command requires an explicit user action and only tests DB connectivity, not:
- LLM API connectivity
- Required environment setup
- Plugin initialization status

### Silent Error Handling
**Files:** `src/components/SettingsScreen.tsx`, `src/components/MagicChat.tsx`

Several error paths silently fail or catch broadly:

```typescript
// SettingsScreen.tsx:65-81 - catches all errors, uses defaults
} catch {
    // No saved settings yet, use defaults
}
```

```typescript
// MagicChat.tsx:92 - only logs to console
console.error("Failed to clear chat:", e);
```

Errors that should surface to users (e.g., LLM API failures) are converted to error messages but with no error tracking.

### No Metrics or Observability
No performance metrics, query timing histograms, or usage tracking. The `QueryResult` struct tracks `execution_time_ms` but:
- No logging of slow queries
- No aggregation of query patterns
- No LLM token usage tracking

### GitIgnore Missing Application Data
**File:** `.gitignore`  
**Line:** 25

```gitignore
*.local
```

Does not explicitly exclude `settings.json` from accidental commits. While Tauri's store plugin stores data in an app-specific directory (not the project root), this is deployment-dependent.

---

## Summary Table

| Category | Severity | Items |
|----------|----------|-------|
| Technical Debt | Medium | 3 |
| Security | High | 4 |
| Performance | Medium | 4 |
| Scalability | Low | 2 |
| Dependency Risks | Medium | 2 |
| Operational | High | 5 |

**Total distinct concerns:** 20
