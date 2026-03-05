use tauri::State;

use crate::db::{self, DbConfig, QueryResult, TableSchema};
use crate::llm::{self, ChatMessage, LlmConfig, LlmResponse};
use crate::safety;
use crate::state::AppState;

/// Test database connection
#[tauri::command]
pub async fn test_connection(
    db_type: String,
    connection_string: String,
) -> Result<String, String> {
    let config = DbConfig {
        db_type,
        connection_string,
    };

    let pool = db::connect(&config).await.map_err(|e: anyhow::Error| e.to_string())?;
    pool.close().await;

    Ok("Connection successful!".to_string())
}

/// Connect to database and store the pool in app state
#[tauri::command]
pub async fn connect_database(
    db_type: String,
    connection_string: String,
    state: State<'_, AppState>,
) -> Result<Vec<TableSchema>, String> {
    let config = DbConfig {
        db_type: db_type.clone(),
        connection_string,
    };

    let pool = db::connect(&config).await.map_err(|e: anyhow::Error| e.to_string())?;
    let schema = db::fetch_schema(&pool, &db_type)
        .await
        .map_err(|e: anyhow::Error| e.to_string())?;

    // Store pool and schema in state
    *state.pool.lock().unwrap() = Some(pool);
    *state.schema.lock().unwrap() = schema.clone();
    *state.db_type.lock().unwrap() = db_type;

    Ok(schema)
}

/// Disconnect from the database
#[tauri::command]
pub async fn disconnect_database(state: State<'_, AppState>) -> Result<(), String> {
    let pool = state.pool.lock().unwrap().take();
    if let Some(pool) = pool {
        pool.close().await;
    }
    *state.schema.lock().unwrap() = vec![];
    *state.db_type.lock().unwrap() = String::new();
    *state.chat_history.lock().unwrap() = vec![];
    *state.current_sql.lock().unwrap() = None;
    Ok(())
}

/// Get the current database schema
#[tauri::command]
pub async fn get_schema(state: State<'_, AppState>) -> Result<Vec<TableSchema>, String> {
    let schema = state.schema.lock().unwrap().clone();
    Ok(schema)
}

/// Save LLM configuration
#[tauri::command]
pub async fn save_llm_config(
    provider: String,
    model: String,
    api_key: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    *state.llm_config.lock().unwrap() = Some(LlmConfig {
        provider,
        model,
        api_key,
    });
    Ok(())
}

/// Generate SQL from natural language
#[tauri::command]
pub async fn generate_sql(
    prompt: String,
    state: State<'_, AppState>,
) -> Result<LlmResponse, String> {
    let llm_config = state
        .llm_config
        .lock()
        .unwrap()
        .clone()
        .ok_or("LLM not configured. Please set up your API key in Settings.")?;

    let schema = state.schema.lock().unwrap().clone();
    if schema.is_empty() {
        return Err("No database schema loaded. Please connect to a database first.".to_string());
    }

    let chat_history = state.chat_history.lock().unwrap().clone();

    let response = llm::generate_sql(&llm_config, &prompt, &schema, &chat_history)
        .await
        .map_err(|e| e.to_string())?;

    // Validate the generated SQL for safety
    safety::validate_sql(&response.sql).map_err(|e| e.to_string())?;

    // Store the generated SQL
    *state.current_sql.lock().unwrap() = Some(response.sql.clone());

    // Update chat history
    {
        let mut history = state.chat_history.lock().unwrap();
        history.push(ChatMessage {
            role: "user".to_string(),
            content: prompt,
        });
        history.push(ChatMessage {
            role: "assistant".to_string(),
            content: serde_json::to_string(&response).unwrap_or_default(),
        });
    }

    Ok(response)
}

/// Execute a SQL query
#[tauri::command]
pub async fn execute_sql(sql: String, state: State<'_, AppState>) -> Result<QueryResult, String> {
    // Validate SQL safety first
    safety::validate_sql(&sql).map_err(|e| e.to_string())?;

    let pool = state.pool.lock().unwrap().clone();
    let pool = pool.ok_or("Not connected to any database.")?;

    let result = db::execute_query(&pool, &sql)
        .await
        .map_err(|e| e.to_string())?;

    Ok(result)
}

/// Send a chat message for refinement
#[tauri::command]
pub async fn chat_message(
    message: String,
    state: State<'_, AppState>,
) -> Result<LlmResponse, String> {
    let llm_config = state
        .llm_config
        .lock()
        .unwrap()
        .clone()
        .ok_or("LLM not configured.")?;

    let schema = state.schema.lock().unwrap().clone();
    let chat_history = state.chat_history.lock().unwrap().clone();
    let current_sql = state.current_sql.lock().unwrap().clone();

    let response = llm::chat(
        &llm_config,
        &message,
        &schema,
        &chat_history,
        current_sql.as_deref(),
    )
    .await
    .map_err(|e| e.to_string())?;

    // Validate the refined SQL
    safety::validate_sql(&response.sql).map_err(|e| e.to_string())?;

    // Update state
    *state.current_sql.lock().unwrap() = Some(response.sql.clone());
    {
        let mut history = state.chat_history.lock().unwrap();
        history.push(ChatMessage {
            role: "user".to_string(),
            content: message,
        });
        history.push(ChatMessage {
            role: "assistant".to_string(),
            content: serde_json::to_string(&response).unwrap_or_default(),
        });
    }

    Ok(response)
}

/// Clear chat history
#[tauri::command]
pub async fn clear_chat(state: State<'_, AppState>) -> Result<(), String> {
    *state.chat_history.lock().unwrap() = vec![];
    *state.current_sql.lock().unwrap() = None;
    Ok(())
}
