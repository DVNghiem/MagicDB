# Project

**Name:** MagicDB
**Description:** A GUI tool for running SQL queries against multiple databases (PostgreSQL, MySQL, SQLite) with AI assistance via LLM providers. Desktop app built with Tauri.
**Tech stack:** TypeScript, Rust, React 19, Tauri 2, Vite, sqlx, sqlparser

---

## Goals

- Beautiful, modern UI that is easy to use
- Streamlined API key setup UX
- Smooth animations for transitions and interactions
- Standard window management (min/max)

## Non-negotiables

- Keep existing Rust backend architecture intact
- Don't modify LLM integration or security model
- Don't change database schema or backend logic

## Out of Scope

- Backend logic / API contracts
- Database schema changes
- LLM integration changes
- Security model modifications
- Rust architecture refactoring