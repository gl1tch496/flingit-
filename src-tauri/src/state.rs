use std::sync::Arc;

use crate::{settings::SettingsStore, transfer::Transfers};

/// State shared between commands.
pub struct AppState {
    pub transfers: Arc<Transfers>,
    pub settings: Arc<SettingsStore>,
}

impl AppState {
    pub fn new(settings: SettingsStore) -> Self {
        Self {
            transfers: Arc::default(),
            settings: Arc::new(settings),
        }
    }
}
