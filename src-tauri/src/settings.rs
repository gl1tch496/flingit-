//! What the user chose on the Settings page, kept in a small JSON file.

use std::{
    fs, io,
    path::{Path, PathBuf},
    sync::{Mutex, MutexGuard, PoisonError},
};

use serde::{Deserialize, Serialize};

/// How received files are grouped inside the save folder.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Organize {
    #[default]
    Off,
    Day,
    Phone,
}

/// The language of the phone page. Matches `Language` in `src/i18n/index.ts`.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Language {
    #[default]
    En,
    Ar,
}

/// The choices the UI may change directly.
/// Matches `Options` in `src/types/settings.ts`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Options {
    pub organize: Organize,
    pub skip_duplicates: bool,
    pub keep_dates: bool,
    /// Closes an unused link after this many minutes. Zero means never.
    pub close_after_minutes: u32,
}

impl Default for Options {
    fn default() -> Self {
        Self {
            organize: Organize::Off,
            skip_duplicates: true,
            keep_dates: true,
            close_after_minutes: 30,
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
struct Saved {
    /// Empty while the default folder is used.
    folder: Option<PathBuf>,
    #[serde(flatten)]
    options: Options,
}

/// Matches `Settings` in `src/types/settings.ts`.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub folder: PathBuf,
    pub custom_folder: bool,
    #[serde(flatten)]
    pub options: Options,
}

pub struct SettingsStore {
    file: PathBuf,
    default_folder: PathBuf,
    saved: Mutex<Saved>,
    /// The UI remembers this one and sends it at every start.
    language: Mutex<Language>,
}

impl SettingsStore {
    /// Falls back to the defaults if the file is missing or damaged.
    pub fn load(file: PathBuf, default_folder: PathBuf) -> Self {
        let saved = fs::read(&file)
            .ok()
            .and_then(|bytes| serde_json::from_slice(&bytes).ok())
            .unwrap_or_default();
        Self {
            file,
            default_folder,
            saved: Mutex::new(saved),
            language: Mutex::default(),
        }
    }

    fn lock(&self) -> MutexGuard<'_, Saved> {
        self.saved.lock().unwrap_or_else(PoisonError::into_inner)
    }

    pub fn get(&self) -> Settings {
        let saved = self.lock();
        Settings {
            folder: saved
                .folder
                .clone()
                .unwrap_or_else(|| self.default_folder.clone()),
            custom_folder: saved.folder.is_some(),
            options: saved.options,
        }
    }

    pub fn language(&self) -> Language {
        *self.language.lock().unwrap_or_else(PoisonError::into_inner)
    }

    pub fn set_language(&self, language: Language) {
        *self.language.lock().unwrap_or_else(PoisonError::into_inner) = language;
    }

    pub fn set_options(&self, options: Options) -> io::Result<()> {
        self.change(|saved| saved.options = options)
    }

    /// `None` goes back to the default folder.
    pub fn set_folder(&self, folder: Option<PathBuf>) -> io::Result<()> {
        self.change(|saved| saved.folder = folder)
    }

    /// Only keeps a change that also reached the disk.
    fn change(&self, change: impl FnOnce(&mut Saved)) -> io::Result<()> {
        let mut saved = self.lock();
        let mut next = saved.clone();
        change(&mut next);
        write(&self.file, &serde_json::to_vec_pretty(&next)?)?;
        *saved = next;
        Ok(())
    }
}

/// Writes a new file first, so a crash never leaves half of one.
fn write(file: &Path, bytes: &[u8]) -> io::Result<()> {
    if let Some(folder) = file.parent() {
        fs::create_dir_all(folder)?;
    }
    let new = file.with_extension("new");
    fs::write(&new, bytes)?;
    fs::rename(new, file)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn remembers_choices_and_survives_a_damaged_file() {
        let folder = std::env::temp_dir().join(format!("flingit-settings-{}", std::process::id()));
        let file = folder.join("settings.json");
        let load = || SettingsStore::load(file.clone(), PathBuf::from("default"));

        let options = Options {
            organize: Organize::Day,
            skip_duplicates: false,
            ..Options::default()
        };
        load().set_options(options).unwrap();
        load().set_folder(Some("other".into())).unwrap();
        assert_eq!(load().get().options, options);
        assert_eq!(load().get().folder, PathBuf::from("other"));

        load().set_folder(None).unwrap();
        assert_eq!(load().get().folder, PathBuf::from("default"));

        fs::write(&file, r#"{"organize":"phone"}"#).unwrap();
        assert_eq!(load().get().options.organize, Organize::Phone);
        assert!(load().get().options.keep_dates);

        fs::write(&file, b"{ damaged").unwrap();
        assert_eq!(load().get().options, Options::default());
        fs::remove_dir_all(folder).unwrap();
    }
}
