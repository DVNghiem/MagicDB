use anyhow::{anyhow, Result};
use serde::{Deserialize, Serialize};

use crate::db::TableSchema;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LlmConfig {
    pub provider: String,
    pub model: String,
    pub api_key: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatMessage {
    pub role: String, // "user", "assistant", "system"
    pub content: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LlmResponse {
    pub sql: String,
    pub explanation: String,
}

/// Build the system prompt with schema context
fn build_system_prompt(schema: &[TableSchema]) -> String {
    let mut schema_text = String::new();
    for table in schema {
        schema_text.push_str(&format!("\nTable: {}\n", table.table_name));
        schema_text.push_str("Columns:\n");
        for col in &table.columns {
            schema_text.push_str(&format!(
                "  - {} ({}, {})\n",
                col.column_name,
                col.data_type,
                if col.is_nullable { "nullable" } else { "not null" }
            ));
        }
    }

    format!(
        r#"You are MagicDB, an expert SQL assistant. You help users query their databases using natural language.
You support both English and Vietnamese queries.

CRITICAL RULES:
1. ONLY generate SELECT statements. NEVER generate INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, or any other DML/DDL statements.
2. Always return valid, executable SQL.
3. Use proper table and column names from the schema provided.
4. If unsure, ask for clarification rather than guessing.
5. Keep queries efficient and readable.

DATABASE SCHEMA:
{}

RESPONSE FORMAT:
Always respond with a JSON object in this exact format:
{{
  "sql": "YOUR SQL QUERY HERE",
  "explanation": "Brief explanation of what the query does"
}}

Only return the JSON object, no other text."#,
        schema_text
    )
}

/// Generate SQL from natural language using an LLM provider
pub async fn generate_sql(
    config: &LlmConfig,
    prompt: &str,
    schema: &[TableSchema],
    chat_history: &[ChatMessage],
) -> Result<LlmResponse> {
    let system_prompt = build_system_prompt(schema);

    let mut messages = vec![ChatMessage {
        role: "system".to_string(),
        content: system_prompt,
    }];

    // Add chat history for context
    messages.extend(chat_history.iter().cloned());

    // Add the current user message
    messages.push(ChatMessage {
        role: "user".to_string(),
        content: prompt.to_string(),
    });

    let response_text = match config.provider.to_lowercase().as_str() {
        "openai" | "deepseek" | "groq" => call_openai_compatible(config, &messages).await?,
        "anthropic" => call_anthropic(config, &messages).await?,
        "google" | "gemini" => call_gemini(config, &messages).await?,
        _ => return Err(anyhow!("Unsupported LLM provider: {}", config.provider)),
    };

    // Parse the JSON response
    parse_llm_response(&response_text)
}

/// Send a chat message for multi-turn refinement
pub async fn chat(
    config: &LlmConfig,
    message: &str,
    schema: &[TableSchema],
    chat_history: &[ChatMessage],
    current_sql: Option<&str>,
) -> Result<LlmResponse> {
    let mut enhanced_message = message.to_string();
    if let Some(sql) = current_sql {
        enhanced_message = format!(
            "Current SQL query:\n```sql\n{}\n```\n\nUser request: {}",
            sql, message
        );
    }

    generate_sql(config, &enhanced_message, schema, chat_history).await
}

fn parse_llm_response(text: &str) -> Result<LlmResponse> {
    // Try to extract JSON from the response
    let trimmed = text.trim();

    // Try direct parse
    if let Ok(response) = serde_json::from_str::<LlmResponse>(trimmed) {
        return Ok(response);
    }

    // Try to find JSON in markdown code blocks
    if let Some(start) = trimmed.find('{') {
        if let Some(end) = trimmed.rfind('}') {
            let json_str = &trimmed[start..=end];
            if let Ok(response) = serde_json::from_str::<LlmResponse>(json_str) {
                return Ok(response);
            }
        }
    }

    // If we can't parse JSON, treat the whole thing as SQL
    Ok(LlmResponse {
        sql: trimmed.to_string(),
        explanation: "Generated SQL query".to_string(),
    })
}

/// Call OpenAI-compatible API (works for OpenAI, DeepSeek, Groq)
async fn call_openai_compatible(config: &LlmConfig, messages: &[ChatMessage]) -> Result<String> {
    let base_url = match config.provider.to_lowercase().as_str() {
        "openai" => "https://api.openai.com/v1",
        "deepseek" => "https://api.deepseek.com/v1",
        "groq" => "https://api.groq.com/openai/v1",
        _ => "https://api.openai.com/v1",
    };

    let client = reqwest::Client::new();
    let body = serde_json::json!({
        "model": config.model,
        "messages": messages.iter().map(|m| {
            serde_json::json!({
                "role": m.role,
                "content": m.content
            })
        }).collect::<Vec<_>>(),
        "temperature": 0.1,
        "max_tokens": 2048
    });

    let response = client
        .post(format!("{}/chat/completions", base_url))
        .header("Authorization", format!("Bearer {}", config.api_key))
        .header("Content-Type", "application/json")
        .json(&body)
        .send()
        .await
        .map_err(|e| anyhow!("Failed to call LLM API: {}", e))?;

    if !response.status().is_success() {
        let status = response.status();
        let error_text = response.text().await.unwrap_or_default();
        return Err(anyhow!("LLM API error ({}): {}", status, error_text));
    }

    let json: serde_json::Value = response.json().await?;
    let content = json["choices"][0]["message"]["content"]
        .as_str()
        .ok_or_else(|| anyhow!("Invalid response format from LLM API"))?
        .to_string();

    Ok(content)
}

/// Call Anthropic Claude API
async fn call_anthropic(config: &LlmConfig, messages: &[ChatMessage]) -> Result<String> {
    let client = reqwest::Client::new();

    // Anthropic uses a different format - system message is separate
    let system_msg = messages
        .iter()
        .find(|m| m.role == "system")
        .map(|m| m.content.clone())
        .unwrap_or_default();

    let user_messages: Vec<serde_json::Value> = messages
        .iter()
        .filter(|m| m.role != "system")
        .map(|m| {
            serde_json::json!({
                "role": m.role,
                "content": m.content
            })
        })
        .collect();

    let body = serde_json::json!({
        "model": config.model,
        "max_tokens": 2048,
        "system": system_msg,
        "messages": user_messages,
        "temperature": 0.1
    });

    let response = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", &config.api_key)
        .header("anthropic-version", "2023-06-01")
        .header("Content-Type", "application/json")
        .json(&body)
        .send()
        .await
        .map_err(|e| anyhow!("Failed to call Anthropic API: {}", e))?;

    if !response.status().is_success() {
        let status = response.status();
        let error_text = response.text().await.unwrap_or_default();
        return Err(anyhow!("Anthropic API error ({}): {}", status, error_text));
    }

    let json: serde_json::Value = response.json().await?;
    let content = json["content"][0]["text"]
        .as_str()
        .ok_or_else(|| anyhow!("Invalid response format from Anthropic API"))?
        .to_string();

    Ok(content)
}

/// Call Google Gemini API
async fn call_gemini(config: &LlmConfig, messages: &[ChatMessage]) -> Result<String> {
    let client = reqwest::Client::new();

    // Convert messages to Gemini format
    let system_instruction = messages
        .iter()
        .find(|m| m.role == "system")
        .map(|m| {
            serde_json::json!({
                "parts": [{"text": m.content}]
            })
        });

    let contents: Vec<serde_json::Value> = messages
        .iter()
        .filter(|m| m.role != "system")
        .map(|m| {
            let role = if m.role == "assistant" {
                "model"
            } else {
                "user"
            };
            serde_json::json!({
                "role": role,
                "parts": [{"text": m.content}]
            })
        })
        .collect();

    let mut body = serde_json::json!({
        "contents": contents,
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 2048
        }
    });

    if let Some(sys) = system_instruction {
        body["system_instruction"] = sys;
    }

    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent?key={}",
        config.model, config.api_key
    );

    let response = client
        .post(&url)
        .header("Content-Type", "application/json")
        .json(&body)
        .send()
        .await
        .map_err(|e| anyhow!("Failed to call Gemini API: {}", e))?;

    if !response.status().is_success() {
        let status = response.status();
        let error_text = response.text().await.unwrap_or_default();
        return Err(anyhow!("Gemini API error ({}): {}", status, error_text));
    }

    let json: serde_json::Value = response.json().await?;
    let content = json["candidates"][0]["content"]["parts"][0]["text"]
        .as_str()
        .ok_or_else(|| anyhow!("Invalid response format from Gemini API"))?
        .to_string();

    Ok(content)
}
