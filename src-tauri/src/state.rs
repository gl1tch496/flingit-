use std::sync::Arc;

use crate::transfer::Transfers;

/// State shared between commands.
#[derive(Default)]
pub struct AppState {
    pub transfers: Arc<Transfers>,
}
