use std::{fmt, io};

use serde::{ser::SerializeStruct, Serialize, Serializer};

/// Every error the backend can produce. The UI translates them by their code.
#[derive(Debug)]
pub enum AppError {
    /// The desktop runtime failed to start or stopped unexpectedly.
    Runtime(tauri::Error),
    /// This computer has no local network address a phone could reach.
    NoNetwork,
    /// The local server could not start.
    Server(io::Error),
    /// The save folder could not be found, created or read.
    Folder(io::Error),
    /// The settings could not be saved.
    Settings(io::Error),
    /// The system's secure random source failed.
    Random,
    /// The link does not fit in a QR code.
    QrCode,
}

impl AppError {
    /// Matches the keys of `errors` in `src/i18n/en.ts`.
    fn code(&self) -> &'static str {
        match self {
            Self::Runtime(_) => "runtime",
            Self::NoNetwork => "noNetwork",
            Self::Server(_) => "server",
            Self::Folder(_) => "folder",
            Self::Settings(_) => "settings",
            Self::Random => "random",
            Self::QrCode => "qrCode",
        }
    }
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Runtime(source) => write!(f, "Flingit could not run: {source}"),
            Self::NoNetwork => write!(
                f,
                "This computer is not on a network. Connect it to the same Wi-Fi as your phone."
            ),
            Self::Server(source) => write!(f, "The link could not be opened: {source}"),
            Self::Folder(source) => write!(f, "The save folder could not be used: {source}"),
            Self::Settings(source) => write!(f, "The settings could not be saved: {source}"),
            Self::Random => write!(f, "A secure link could not be created."),
            Self::QrCode => write!(f, "The QR code could not be created."),
        }
    }
}

impl std::error::Error for AppError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            Self::Runtime(source) => Some(source),
            Self::Server(source) | Self::Folder(source) | Self::Settings(source) => Some(source),
            Self::NoNetwork | Self::Random | Self::QrCode => None,
        }
    }
}

impl From<tauri::Error> for AppError {
    fn from(source: tauri::Error) -> Self {
        Self::Runtime(source)
    }
}

impl Serialize for AppError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        let detail = std::error::Error::source(self).map(ToString::to_string);
        let mut error = serializer.serialize_struct("AppError", 2)?;
        error.serialize_field("code", self.code())?;
        error.serialize_field("detail", &detail)?;
        error.end()
    }
}
