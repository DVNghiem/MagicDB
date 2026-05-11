mod commands;
mod db;
mod llm;
mod safety;
mod state;

use state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            commands::test_connection,
            commands::connect_database,
            commands::disconnect_database,
            commands::get_schema,
            commands::save_llm_config,
            commands::generate_sql,
            commands::execute_sql,
            commands::chat_message,
            commands::clear_chat,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
