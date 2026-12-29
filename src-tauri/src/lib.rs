pub mod commands;
pub mod devices;
pub mod error;
pub mod random;
pub mod state;
pub mod storage;
pub mod transfer;

use error::AppError;
use state::AppState;

/// Builds and runs the desktop app. Returns once the app has closed.
pub fn run() -> Result<(), AppError> {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            commands::app::get_app_info,
            commands::transfer::watch_transfers,
            commands::transfer::open_link,
            commands::transfer::close_link,
            commands::transfer::share_photos,
            commands::transfer::unshare_photo,
            commands::transfer::list_photos,
            commands::transfer::open_photo_folder,
        ])
        .run(tauri::generate_context!())?;

    Ok(())
}
