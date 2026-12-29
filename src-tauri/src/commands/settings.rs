use tauri::{AppHandle, State, WebviewWindow};
use tauri_plugin_dialog::DialogExt;
use tokio::sync::oneshot;

use crate::{
    error::AppError,
    settings::{Language, Options, Settings},
    state::AppState,
    storage,
};

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> Settings {
    state.settings.get()
}

/// Sets the language of the phone page.
#[tauri::command]
pub fn set_language(state: State<'_, AppState>, language: Language) {
    state.settings.set_language(language);
}

/// Saves everything except the folder, which only the user can pick.
#[tauri::command]
pub fn save_options(state: State<'_, AppState>, options: Options) -> Result<Settings, AppError> {
    state
        .settings
        .set_options(options)
        .map_err(AppError::Settings)?;
    Ok(state.settings.get())
}

/// Lets the user pick where received files are saved.
#[tauri::command]
pub async fn choose_folder(
    app: AppHandle,
    window: WebviewWindow,
    state: State<'_, AppState>,
    title: String,
) -> Result<Settings, AppError> {
    let (picked, choice) = oneshot::channel();
    app.dialog()
        .file()
        .set_parent(&window)
        .set_title(title)
        .pick_folder(move |folder| {
            let _ = picked.send(folder);
        });

    let folder = choice.await.ok().flatten().map(|path| path.into_path());
    if let Some(Ok(folder)) = folder {
        storage::check_writable(&folder).map_err(AppError::Folder)?;
        state
            .settings
            .set_folder(Some(folder))
            .map_err(AppError::Settings)?;
    }
    Ok(state.settings.get())
}

/// Goes back to the `Flingit` folder inside Pictures.
#[tauri::command]
pub fn reset_folder(state: State<'_, AppState>) -> Result<Settings, AppError> {
    state
        .settings
        .set_folder(None)
        .map_err(AppError::Settings)?;
    Ok(state.settings.get())
}
