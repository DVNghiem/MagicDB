use anyhow::{anyhow, Result};
use serde::{Deserialize, Serialize};
use sqlx::any::{AnyPoolOptions, AnyRow};
use sqlx::AnyPool;
use sqlx::{Column, Row, TypeInfo};
use std::time::Instant;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DbConfig {
    pub db_type: String,
    pub connection_string: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TableSchema {
    pub table_name: String,
    pub columns: Vec<ColumnSchema>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ColumnSchema {
    pub column_name: String,
    pub data_type: String,
    pub is_nullable: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QueryResult {
    pub columns: Vec<String>,
    pub rows: Vec<Vec<serde_json::Value>>,
    pub row_count: usize,
    pub execution_time_ms: u64,
}

/// Connect to a database and return a connection pool
pub async fn connect(config: &DbConfig) -> Result<AnyPool> {
    sqlx::any::install_default_drivers();

    let conn_str = match config.db_type.to_lowercase().as_str() {
        "postgresql" | "postgres" => {
            if config.connection_string.starts_with("postgres://") {
                config.connection_string.clone()
            } else {
                format!("postgres://{}", config.connection_string)
            }
        }
        "mysql" => {
            if config.connection_string.starts_with("mysql://") {
                config.connection_string.clone()
            } else {
                format!("mysql://{}", config.connection_string)
            }
        }
        "sqlite" => {
            if config.connection_string.starts_with("sqlite://") {
                config.connection_string.clone()
            } else {
                format!("sqlite://{}", config.connection_string)
            }
        }
        _ => return Err(anyhow!("Unsupported database type: {}", config.db_type)),
    };

    let pool = AnyPoolOptions::new()
        .max_connections(5)
        .connect(&conn_str)
        .await
        .map_err(|e| anyhow!("Failed to connect to database: {}", e))?;

    Ok(pool)
}

/// Fetch schema information for all tables in the database
pub async fn fetch_schema(pool: &AnyPool, db_type: &str) -> Result<Vec<TableSchema>> {
    let schemas = match db_type.to_lowercase().as_str() {
        "postgresql" | "postgres" => fetch_postgres_schema(pool).await?,
        "mysql" => fetch_mysql_schema(pool).await?,
        "sqlite" => fetch_sqlite_schema(pool).await?,
        _ => return Err(anyhow!("Unsupported database type: {}", db_type)),
    };
    Ok(schemas)
}

async fn fetch_postgres_schema(pool: &AnyPool) -> Result<Vec<TableSchema>> {
    let table_rows: Vec<AnyRow> = sqlx::query(
        "SELECT table_name::text FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
    )
    .fetch_all(pool)
    .await?;

    let mut schemas = Vec::new();
    for row in &table_rows {
        let table_name: String = row.get("table_name");
        let col_rows: Vec<AnyRow> = sqlx::query(
            "SELECT column_name::text, data_type::text, is_nullable::text FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position"
        )
        .bind(&table_name)
        .fetch_all(pool)
        .await?;

        let columns = col_rows
            .iter()
            .map(|r| ColumnSchema {
                column_name: r.get("column_name"),
                data_type: r.get("data_type"),
                is_nullable: {
                    let v: String = r.get("is_nullable");
                    v == "YES"
                },
            })
            .collect();

        schemas.push(TableSchema {
            table_name,
            columns,
        });
    }
    Ok(schemas)
}

async fn fetch_mysql_schema(pool: &AnyPool) -> Result<Vec<TableSchema>> {
    let table_rows: Vec<AnyRow> = sqlx::query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY table_name"
    )
    .fetch_all(pool)
    .await?;

    let mut schemas = Vec::new();
    for row in &table_rows {
        let table_name: String = row.get(0);
        let col_rows: Vec<AnyRow> = sqlx::query(
            "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? ORDER BY ordinal_position"
        )
        .bind(&table_name)
        .fetch_all(pool)
        .await?;

        let columns = col_rows
            .iter()
            .map(|r| ColumnSchema {
                column_name: r.get(0),
                data_type: r.get(1),
                is_nullable: {
                    let v: String = r.get(2);
                    v == "YES"
                },
            })
            .collect();

        schemas.push(TableSchema {
            table_name,
            columns,
        });
    }
    Ok(schemas)
}

async fn fetch_sqlite_schema(pool: &AnyPool) -> Result<Vec<TableSchema>> {
    let table_rows: Vec<AnyRow> = sqlx::query(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .fetch_all(pool)
    .await?;

    let mut schemas = Vec::new();
    for row in &table_rows {
        let table_name: String = row.get(0);
        let col_rows: Vec<AnyRow> = sqlx::query(&format!("PRAGMA table_info(\"{}\")", table_name))
            .fetch_all(pool)
            .await?;

        let columns = col_rows
            .iter()
            .map(|r| {
                let notnull: i32 = r.get(3);
                ColumnSchema {
                    column_name: r.get(1),
                    data_type: r.get::<String, _>(2),
                    is_nullable: notnull == 0,
                }
            })
            .collect();

        schemas.push(TableSchema {
            table_name,
            columns,
        });
    }
    Ok(schemas)
}

/// Execute a SQL query and return results
pub async fn execute_query(pool: &AnyPool, sql: &str) -> Result<QueryResult> {
    let start = Instant::now();
    let rows: Vec<AnyRow> = sqlx::query(sql).fetch_all(pool).await?;
    let execution_time_ms = start.elapsed().as_millis() as u64;

    if rows.is_empty() {
        return Ok(QueryResult {
            columns: vec![],
            rows: vec![],
            row_count: 0,
            execution_time_ms,
        });
    }

    let columns: Vec<String> = rows[0]
        .columns()
        .iter()
        .map(|c| c.name().to_string())
        .collect();

    let mut result_rows = Vec::new();
    for row in &rows {
        let mut values = Vec::new();
        for (i, col) in row.columns().iter().enumerate() {
            let value = extract_value(row, i, col.type_info().name());
            values.push(value);
        }
        result_rows.push(values);
    }

    Ok(QueryResult {
        columns,
        row_count: result_rows.len(),
        rows: result_rows,
        execution_time_ms,
    })
}

fn extract_value(row: &AnyRow, index: usize, type_name: &str) -> serde_json::Value {
    // Try to extract as various types, falling back gracefully
    match type_name.to_uppercase().as_str() {
        "NAME" | "TEXT" | "VARCHAR" | "CHAR" | "BPCHAR" | "CHARACTER VARYING" | "CHARACTER" => {
            if let Ok(v) = row.try_get::<String, _>(index) {
                serde_json::Value::String(v)
            } else {
                serde_json::Value::Null
            }
        }
        "INT4" | "INT8" | "INT2" | "INTEGER" | "BIGINT" | "SMALLINT" | "SERIAL" | "BIGSERIAL" => {
            if let Ok(v) = row.try_get::<i64, _>(index) {
                serde_json::Value::Number(v.into())
            } else if let Ok(v) = row.try_get::<i32, _>(index) {
                serde_json::Value::Number(v.into())
            } else {
                serde_json::Value::Null
            }
        }
        "FLOAT4" | "FLOAT8" | "REAL" | "DOUBLE" | "DOUBLE PRECISION" | "NUMERIC" | "DECIMAL" => {
            if let Ok(v) = row.try_get::<f64, _>(index) {
                serde_json::Number::from_f64(v)
                    .map(serde_json::Value::Number)
                    .unwrap_or(serde_json::Value::Null)
            } else {
                serde_json::Value::Null
            }
        }
        "BOOL" | "BOOLEAN" => {
            if let Ok(v) = row.try_get::<bool, _>(index) {
                serde_json::Value::Bool(v)
            } else {
                serde_json::Value::Null
            }
        }
        _ => {
            // Default: try as string
            if let Ok(v) = row.try_get::<String, _>(index) {
                serde_json::Value::String(v)
            } else if let Ok(v) = row.try_get::<i64, _>(index) {
                serde_json::Value::Number(v.into())
            } else if let Ok(v) = row.try_get::<f64, _>(index) {
                serde_json::Number::from_f64(v)
                    .map(serde_json::Value::Number)
                    .unwrap_or(serde_json::Value::Null)
            } else if let Ok(v) = row.try_get::<bool, _>(index) {
                serde_json::Value::Bool(v)
            } else {
                serde_json::Value::Null
            }
        }
    }
}
