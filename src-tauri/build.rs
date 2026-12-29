fn main() {
    // Listing commands here makes each one opt-in: a window can only call a
    // command that its capability file allows.
    let manifest = tauri_build::AppManifest::new().commands(&[
        "get_app_info",
        "get_settings",
        "set_language",
        "save_options",
        "choose_folder",
        "reset_folder",
        "watch_transfers",
        "open_link",
        "close_link",
        "share_files",
        "unshare_file",
        "list_files",
        "open_folder",
    ]);

    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest))
        .expect("failed to run the Tauri build script");
}
