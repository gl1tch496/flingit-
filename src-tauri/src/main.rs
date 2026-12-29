// Prevents an extra console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    if let Err(error) = flingit_lib::run() {
        eprintln!("{error}");
        std::process::exit(1);
    }
}
