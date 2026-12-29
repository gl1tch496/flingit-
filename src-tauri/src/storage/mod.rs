//! Saves received files exactly as they arrived, byte for byte.

mod format;
mod name;

use std::{
    fs::{self, OpenOptions},
    io,
    path::{Path, PathBuf},
    time::UNIX_EPOCH,
};

use serde::Serialize;

pub use format::{content_type, extensions, is_supported, HEADER_LEN};
pub use name::clean_name;

const PARTIAL_SUFFIX: &str = ".flingit-part";
const LIST_LIMIT: usize = 200;

/// Matches `MediaFile` in `src/types/transfer.ts`.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaFile {
    pub name: String,
    pub size: u64,
    /// Milliseconds since 1970.
    pub received_at: u64,
}

/// A file that is still arriving. Dropping it deletes the unfinished file.
pub struct PartialFile {
    path: PathBuf,
    finished: bool,
}

impl PartialFile {
    /// `id` must be unique, so uploads never share a file.
    pub fn new(folder: &Path, id: &str) -> io::Result<Self> {
        fs::create_dir_all(folder)?;
        Ok(Self {
            path: folder.join(format!(".{id}{PARTIAL_SUFFIX}")),
            finished: false,
        })
    }

    pub fn path(&self) -> &Path {
        &self.path
    }

    /// Gives the complete file its real name. Never replaces another file.
    pub fn finish(mut self, folder: &Path, name: &str) -> io::Result<MediaFile> {
        let target = reserve_name(folder, name)?;

        if let Err(error) = fs::rename(&self.path, &target) {
            let _ = fs::remove_file(&target);
            return Err(error);
        }

        self.finished = true;
        describe(&target)
    }
}

impl Drop for PartialFile {
    fn drop(&mut self) {
        if !self.finished {
            let _ = fs::remove_file(&self.path);
        }
    }
}

/// Creates an empty file under the first free name: `a.jpg`, `a (1).jpg`, ...
fn reserve_name(folder: &Path, name: &str) -> io::Result<PathBuf> {
    let (stem, extension) = match name.rsplit_once('.') {
        Some((stem, extension)) => (stem, format!(".{extension}")),
        None => (name, String::new()),
    };

    for count in 0..10_000 {
        let candidate = match count {
            0 => folder.join(name),
            _ => folder.join(format!("{stem} ({count}){extension}")),
        };
        match OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&candidate)
        {
            Ok(_) => return Ok(candidate),
            Err(error) if error.kind() == io::ErrorKind::AlreadyExists => continue,
            Err(error) => return Err(error),
        }
    }

    Err(io::Error::from(io::ErrorKind::AlreadyExists))
}

pub fn list(folder: &Path) -> io::Result<Vec<MediaFile>> {
    let entries = match fs::read_dir(folder) {
        Ok(entries) => entries,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(error) => return Err(error),
    };

    let mut files: Vec<MediaFile> = entries
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| path.is_file() && format::kind_of(path).is_some())
        .filter_map(|path| describe(&path).ok())
        .collect();

    files.sort_by_key(|file| std::cmp::Reverse(file.received_at));
    files.truncate(LIST_LIMIT);
    Ok(files)
}

fn describe(path: &Path) -> io::Result<MediaFile> {
    let metadata = fs::metadata(path)?;
    let received_at = metadata
        .modified()?
        .duration_since(UNIX_EPOCH)
        .map_or(0, |time| time.as_millis() as u64);

    Ok(MediaFile {
        name: path
            .file_name()
            .map(|name| name.to_string_lossy().into_owned())
            .unwrap_or_default(),
        size: metadata.len(),
        received_at,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test_folder(name: &str) -> PathBuf {
        let folder = std::env::temp_dir().join(format!("flingit-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        folder
    }

    #[test]
    fn keeps_every_byte_and_never_replaces_a_file() {
        let folder = test_folder("finish");
        for content in [b"first", b"other"] {
            let partial = PartialFile::new(&folder, "id").unwrap();
            fs::write(partial.path(), content).unwrap();
            partial.finish(&folder, "a.jpg").unwrap();
        }

        assert_eq!(fs::read(folder.join("a.jpg")).unwrap(), b"first");
        assert_eq!(fs::read(folder.join("a (1).jpg")).unwrap(), b"other");
        assert_eq!(list(&folder).unwrap().len(), 2);
        fs::remove_dir_all(folder).unwrap();
    }

    #[test]
    fn deletes_an_unfinished_file() {
        let folder = test_folder("drop");
        let partial = PartialFile::new(&folder, "id").unwrap();
        fs::write(partial.path(), b"half").unwrap();
        drop(partial);

        assert_eq!(fs::read_dir(&folder).unwrap().count(), 0);
        fs::remove_dir_all(folder).unwrap();
    }
}
