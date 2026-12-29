//! Ways to move photos and videos between a phone and this computer. Local Wi-Fi works; Bluetooth is only planned.

pub mod bluetooth;
pub mod local_network;
mod transfers;

pub use transfers::{SharedFile, Snapshot, Transfers};
