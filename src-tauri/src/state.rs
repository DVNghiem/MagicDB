use sqlx::AnyPool;
use std::sync::Mutex;

use crate::db::TableSchema;
use crate::llm::{ChatMessage, LlmConfig};

/// Application state shared across Tauri commands
pub struct AppState {
    pub pool: Mutex<Option<AnyPool>>,
    pub schema: Mutex<Vec<TableSchema>>,
    pub db_type: Mutex<String>,
    pub llm_config: Mutex<Option<LlmConfig>>,
    pub chat_history: Mutex<Vec<ChatMessage>>,
    pub current_sql: Mutex<Option<String>>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            pool: Mutex::new(None),
            schema: Mutex::new(vec![]),
            db_type: Mutex::new(String::new()),
            llm_config: Mutex::new(None),
            chat_history: Mutex::new(vec![]),
            current_sql: Mutex::new(None),
        }
    }
}

