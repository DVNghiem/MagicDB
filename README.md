# MagicDB

MagicDB is a desktop app that translates natural language into SQL, executes read-only queries, and shows the results in a fast local interface.

Built with Tauri + React + TypeScript + Rust.

## What It Does

- Connects to `PostgreSQL`, `MySQL`, or `SQLite`.
- Introspects database schema and feeds it to an LLM for context-aware SQL generation.
- Supports multi-turn query refinement in English and Vietnamese.
- Executes SQL and renders sortable/filterable results.
- Exports query results as CSV.
- Enforces read-only query safety checks before execution.

## Tech Stack

- Frontend: `React 19`, `TypeScript`, `Vite`, `Tailwind CSS v4`
- Desktop runtime: `Tauri v2`
- Backend: `Rust`, `tokio`, `sqlx`, `reqwest`, `sqlparser`
- Settings persistence: `@tauri-apps/plugin-store`

## Prerequisites

Install the following before running locally:

- `Node.js` 18+
- `npm` 9+
- Rust toolchain (`rustup`, `cargo`)
- Tauri system dependencies for Linux:
	https://v2.tauri.app/start/prerequisites/

## Quick Start

```bash
npm install
npm run tauri dev
```

This starts:

- Vite dev server on `http://localhost:1420`
- Tauri desktop shell connected to the dev server

## Available Scripts

- `npm run dev`: Run frontend only (Vite)
- `npm run build`: Build frontend for production
- `npm run preview`: Preview production frontend build
- `npm run tauri dev`: Run desktop app in development
- `npm run tauri build`: Build production desktop bundle

## First-Time Setup In App

1. Open `Settings`.
2. Configure AI provider and API key.
3. Configure database type and connection string.
4. Test connection and fetch schema.
5. Start asking questions in `Magic Chat`.

## Supported AI Providers

- OpenAI (OpenAI-compatible endpoint)
- Anthropic
- Google Gemini
- DeepSeek (OpenAI-compatible endpoint)
- Groq (OpenAI-compatible endpoint)

Notes:

- Provider/model choices are stored in a local Tauri store file (`settings.json`).
- API keys are sent to the selected provider API from the local app.

## Database Connection Formats

- PostgreSQL: `postgres://user:password@host:5432/dbname`
- MySQL: `mysql://user:password@host:3306/dbname`
- SQLite: `/absolute/path/to/database.db` or `sqlite:///absolute/path/to/database.db`

## Safety Model

MagicDB validates SQL before execution and blocks potentially destructive operations.

- Allowed: `SELECT`, `EXPLAIN`, selected `SHOW` statements
- Blocked: `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, and related DML/DDL

Validation is implemented in `src-tauri/src/safety.rs` and enforced in both SQL generation and execution commands.

## Project Structure

```text
src/                     React UI
	components/            UI panels and dialogs
src-tauri/
	src/commands.rs        Tauri invoke commands (DB, LLM, chat)
	src/db.rs              Database connect/schema/query logic
	src/llm.rs             Provider clients and prompt orchestration
	src/safety.rs          SQL safety validation
```

## Tauri Commands (Backend API)

- `test_connection`
- `connect_database`
- `disconnect_database`
- `get_schema`
- `save_llm_config`
- `generate_sql`
- `execute_sql`
- `chat_message`
- `clear_chat`

## Security Notes

- Keep API keys private and rotate them regularly.
- Use least-privilege DB users (read-only users are recommended).
- Do not expose local config files publicly.

## Troubleshooting

- App does not start on Linux:
	Verify all Tauri system packages are installed from the prerequisites page.
- Cannot connect to database:
	Re-check connection string format, network access, credentials, and DB user permissions.
- LLM errors:
	Confirm API key, selected model name, provider quota, and outbound internet connectivity.

## License

Add your preferred license in `LICENSE` if this repository will be shared publicly.
