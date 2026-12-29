use serde::Serialize;
use tauri::AppHandle;

/// Matches `AppInfo` in `src/types/app.ts`.
#[derive(Debug, Clone, Serialize)]
pub struct AppInfo {
    pub name: String,
    pub version: String,
}

/// Returns the app name and version from the Tauri package info.
#[tauri::command]
pub fn get_app_info(app: AppHandle) -> AppInfo {
    let package = app.package_info();

    AppInfo {
        name: package.name.clone(),
        version: package.version.to_string(),
    }
}
