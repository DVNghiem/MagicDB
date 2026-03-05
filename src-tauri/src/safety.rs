use anyhow::{anyhow, Result};
use sqlparser::ast::Statement;
use sqlparser::dialect::GenericDialect;
use sqlparser::parser::Parser;

/// Validate that a SQL query is safe (only SELECT statements)
pub fn validate_sql(sql: &str) -> Result<()> {
    let dialect = GenericDialect {};
    let statements = Parser::parse_sql(&dialect, sql)
        .map_err(|e| anyhow!("Failed to parse SQL: {}", e))?;

    if statements.is_empty() {
        return Err(anyhow!("No SQL statement found"));
    }

    for statement in &statements {
        match statement {
            Statement::Query(_) => {
                // SELECT statements are allowed
            }
            Statement::Explain { .. } => {
                // EXPLAIN is also safe
            }
            Statement::ShowTables { .. }
            | Statement::ShowColumns { .. }
            | Statement::ShowCreate { .. } => {
                // SHOW statements are safe
            }
            _ => {
                return Err(anyhow!(
                    "🚫 Blocked: Only SELECT queries are allowed. Detected: {}",
                    get_statement_type(statement)
                ));
            }
        }
    }

    // Additional keyword check for safety
    let upper = sql.to_uppercase();
    let dangerous_keywords = [
        "INSERT INTO",
        "UPDATE ",
        "DELETE FROM",
        "DROP ",
        "ALTER ",
        "TRUNCATE ",
        "CREATE ",
        "GRANT ",
        "REVOKE ",
        "EXEC ",
        "EXECUTE ",
    ];

    for keyword in &dangerous_keywords {
        // Only flag if it's outside of string literals and subqueries
        if upper.contains(keyword) && !is_in_string_literal(&upper, keyword) {
            return Err(anyhow!(
                "🚫 Blocked: Potentially dangerous keyword detected: {}",
                keyword.trim()
            ));
        }
    }

    Ok(())
}

fn get_statement_type(statement: &Statement) -> String {
    match statement {
        Statement::Insert(_) => "INSERT".to_string(),
        Statement::Update { .. } => "UPDATE".to_string(),
        Statement::Delete(_) => "DELETE".to_string(),
        Statement::Drop { .. } => "DROP".to_string(),
        Statement::AlterTable { .. } => "ALTER TABLE".to_string(),
        Statement::Truncate { .. } => "TRUNCATE".to_string(),
        Statement::CreateTable { .. } => "CREATE TABLE".to_string(),
        Statement::CreateView { .. } => "CREATE VIEW".to_string(),
        Statement::Grant { .. } => "GRANT".to_string(),
        Statement::Revoke { .. } => "REVOKE".to_string(),
        _ => format!("{:?}", statement).split('(').next().unwrap_or("UNKNOWN").to_string(),
    }
}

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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_select_allowed() {
        assert!(validate_sql("SELECT * FROM users").is_ok());
        assert!(validate_sql("SELECT id, name FROM users WHERE age > 18").is_ok());
        assert!(validate_sql("SELECT COUNT(*) FROM orders GROUP BY status").is_ok());
    }

    #[test]
    fn test_select_with_join_allowed() {
        assert!(validate_sql(
            "SELECT u.name, o.total FROM users u JOIN orders o ON u.id = o.user_id"
        )
        .is_ok());
    }

    #[test]
    fn test_select_with_subquery_allowed() {
        assert!(validate_sql(
            "SELECT * FROM users WHERE id IN (SELECT user_id FROM orders WHERE total > 100)"
        )
        .is_ok());
    }

    #[test]
    fn test_insert_blocked() {
        assert!(validate_sql("INSERT INTO users (name) VALUES ('test')").is_err());
    }

    #[test]
    fn test_update_blocked() {
        assert!(validate_sql("UPDATE users SET name = 'test' WHERE id = 1").is_err());
    }

    #[test]
    fn test_delete_blocked() {
        assert!(validate_sql("DELETE FROM users WHERE id = 1").is_err());
    }

    #[test]
    fn test_drop_blocked() {
        assert!(validate_sql("DROP TABLE users").is_err());
    }

    #[test]
    fn test_alter_blocked() {
        assert!(validate_sql("ALTER TABLE users ADD COLUMN email TEXT").is_err());
    }

    #[test]
    fn test_truncate_blocked() {
        assert!(validate_sql("TRUNCATE TABLE users").is_err());
    }

    #[test]
    fn test_explain_allowed() {
        assert!(validate_sql("EXPLAIN SELECT * FROM users").is_ok());
    }
}
