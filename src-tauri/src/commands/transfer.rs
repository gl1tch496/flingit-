use std::{io, path::PathBuf, process::Command};

use tauri::{ipc::Channel, AppHandle, Manager, State, WebviewWindow};
use tauri_plugin_dialog::DialogExt;
use tokio::sync::oneshot;

use crate::{
    error::AppError,
    state::AppState,
    storage::{self, MediaFile},
    transfer::{local_network, SharedFile, Snapshot},
};

/// Sends the current state to the UI now, and again after every change.
#[tauri::command]
pub fn watch_transfers(state: State<'_, AppState>, on_change: Channel<Snapshot>) {
    state.transfers.watch(on_change);
}

/// Opens the link that phones use. Does nothing if it is already open.
#[tauri::command]
pub async fn open_link(app: AppHandle, state: State<'_, AppState>) -> Result<(), AppError> {
    let folder = save_folder(&app)?;
    local_network::start(state.transfers.clone(), folder).await
}

/// Closes the link. The same QR code never works again.
#[tauri::command]
pub fn close_link(state: State<'_, AppState>) {
    state.transfers.close();
}

/// Lets the user pick photos and videos and offers them to phones, opening the link if
/// needed. Returns how many of the picked files could not be used.
#[tauri::command]
pub async fn share_files(
    app: AppHandle,
    window: WebviewWindow,
    state: State<'_, AppState>,
) -> Result<usize, AppError> {
    let (picked, choice) = oneshot::channel();
    app.dialog()
        .file()
        .set_parent(&window)
        .set_title("Choose photos and videos to send")
        .add_filter("Photos and videos", &storage::extensions())
        .pick_files(move |files| {
            let _ = picked.send(files);
        });
    let Some(files) = choice.await.ok().flatten() else {
        return Ok(0);
    };

    let total = files.len();
    let shared: Vec<SharedFile> = files
        .into_iter()
        .filter_map(|file| SharedFile::open(file.into_path().ok()?))
        .collect();
    let skipped = total - shared.len();

    if !shared.is_empty() {
        local_network::start(state.transfers.clone(), save_folder(&app)?).await?;
        state.transfers.share(shared);
    }
    Ok(skipped)
}

/// Stops offering one file to phones. The file itself is not touched.
#[tauri::command]
pub fn unshare_file(state: State<'_, AppState>, id: String) {
    state.transfers.unshare(&id);
}

/// Lists the files in the file folder, newest first.
#[tauri::command]
pub async fn list_files(app: AppHandle) -> Result<Vec<MediaFile>, AppError> {
    storage::list(&save_folder(&app)?).map_err(AppError::Folder)
}

/// Shows the file folder in the system's file manager.
#[tauri::command]
pub async fn open_folder(app: AppHandle) -> Result<(), AppError> {
    let folder = save_folder(&app)?;
    std::fs::create_dir_all(&folder).map_err(AppError::Folder)?;

    let program = if cfg!(target_os = "windows") {
        "explorer"
    } else if cfg!(target_os = "macos") {
        "open"
    } else {
        "xdg-open"
    };

    Command::new(program)
        .arg(folder)
        .spawn()
        .map(|_| ())
        .map_err(AppError::Folder)
}

fn save_folder(app: &AppHandle) -> Result<PathBuf, AppError> {
    app.path()
        .picture_dir()
        .map(|pictures| pictures.join("Flingit"))
        .map_err(|error| AppError::Folder(io::Error::other(error)))
}
