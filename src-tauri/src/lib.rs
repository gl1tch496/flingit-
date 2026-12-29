pub mod commands;
pub mod devices;
pub mod error;
pub mod random;
pub mod settings;
pub mod state;
pub mod storage;
pub mod transfer;

use error::AppError;
use settings::SettingsStore;
use state::AppState;
use tauri::{Manager, Window, WindowEvent};

/// Windows keeps drawing a minimized window, so the page is told to stop moving.
fn pause_while_minimized(window: &Window, event: &WindowEvent) {
    if !matches!(event, WindowEvent::Resized(_)) {
        return;
    }
    let (Ok(minimized), Some(page)) = (
        window.is_minimized(),
        window.get_webview_window(window.label()),
    ) else {
        return;
    };
    // This only fails while the window closes.
    let _ = page.eval(format!(
        "document.documentElement.toggleAttribute('data-minimized', {minimized})"
    ));
}

/// Builds and runs the desktop app. Returns once the app has closed.
pub fn run() -> Result<(), AppError> {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let paths = app.path();
            let file = paths.app_config_dir()?.join("settings.json");
            let folder = paths.picture_dir().or_else(|_| paths.home_dir())?;
            app.manage(AppState::new(SettingsStore::load(
                file,
                folder.join("Flingit"),
            )));
            Ok(())
        })
        .on_window_event(pause_while_minimized)
        .invoke_handler(tauri::generate_handler![
            commands::app::get_app_info,
            commands::settings::get_settings,
            commands::settings::set_language,
            commands::settings::save_options,
            commands::settings::choose_folder,
            commands::settings::reset_folder,
            commands::transfer::watch_transfers,
            commands::transfer::open_link,
            commands::transfer::close_link,
            commands::transfer::share_files,
            commands::transfer::unshare_file,
            commands::transfer::list_files,
            commands::transfer::open_folder,
        ])
        .run(tauri::generate_context!())?;

    Ok(())
}
