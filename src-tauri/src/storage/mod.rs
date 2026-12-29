//! Saves received files exactly as they arrived, byte for byte.

mod format;
mod name;

use std::{
    fs::{self, OpenOptions},
    io::{self, Read},
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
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
    /// The folder inside the save folder, or empty.
    pub folder: String,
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

    /// Moves the complete file into `subfolder` under its real name. Never
    /// replaces another file.
    pub fn finish(mut self, root: &Path, subfolder: &str, name: &str) -> io::Result<MediaFile> {
        let folder = &root.join(subfolder);
        fs::create_dir_all(folder)?;
        let target = reserve_name(folder, name)?;

        if let Err(error) = fs::rename(&self.path, &target) {
            let _ = fs::remove_file(&target);
            return Err(error);
        }

        self.finished = true;
        describe(&target, subfolder)
    }
}

impl Drop for PartialFile {
    fn drop(&mut self) {
        if !self.finished {
            let _ = fs::remove_file(&self.path);
        }
    }
}

/// The names a file can get: `a.jpg`, `a (1).jpg`, ...
fn candidates(folder: &Path, name: &str) -> impl Iterator<Item = PathBuf> {
    let (stem, extension) = match name.rsplit_once('.') {
        Some((stem, extension)) => (stem.to_owned(), format!(".{extension}")),
        None => (name.to_owned(), String::new()),
    };
    let first = folder.join(name);
    let folder = folder.to_owned();

    std::iter::once(first)
        .chain((1..10_000).map(move |count| folder.join(format!("{stem} ({count}){extension}"))))
}

/// True if this folder already has the same file under the same name, or under
/// a numbered one. Compares every byte.
pub fn has_same(folder: &Path, name: &str, file: &Path) -> io::Result<bool> {
    let size = fs::metadata(file)?.len();
    for candidate in candidates(folder, name).take_while(|path| path.exists()) {
        if fs::metadata(&candidate)?.len() == size && same_bytes(&candidate, file)? {
            return Ok(true);
        }
    }
    Ok(false)
}

fn same_bytes(a: &Path, b: &Path) -> io::Result<bool> {
    const BLOCK: u64 = 1024 * 1024;
    let (mut a, mut b) = (fs::File::open(a)?, fs::File::open(b)?);
    let (mut left, mut right) = (Vec::new(), Vec::new());
    loop {
        left.clear();
        right.clear();
        a.by_ref().take(BLOCK).read_to_end(&mut left)?;
        b.by_ref().take(BLOCK).read_to_end(&mut right)?;
        if left != right {
            return Ok(false);
        }
        if left.is_empty() {
            return Ok(true);
        }
    }
}

/// Fails if files cannot be saved in this folder.
pub fn check_writable(folder: &Path) -> io::Result<()> {
    let test = folder.join(format!(".test{PARTIAL_SUFFIX}"));
    fs::write(&test, b"")?;
    fs::remove_file(test)
}

/// Reads a day the phone sent, such as `2026-12-29`. It becomes a folder name,
/// so nothing else is accepted.
pub fn day_folder(day: &str) -> Option<&str> {
    let shape = day.len() == 10
        && day.bytes().enumerate().all(|(index, byte)| match index {
            4 | 7 => byte == b'-',
            _ => byte.is_ascii_digit(),
        });
    shape.then_some(day)
}

/// The date the phone gave for a file, unless it makes no sense.
pub fn file_date(milliseconds: u64) -> Option<SystemTime> {
    let date = UNIX_EPOCH.checked_add(std::time::Duration::from_millis(milliseconds))?;
    (milliseconds > 0 && date <= SystemTime::now()).then_some(date)
}

/// Creates an empty file under the first free name.
fn reserve_name(folder: &Path, name: &str) -> io::Result<PathBuf> {
    for candidate in candidates(folder, name) {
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

/// Lists the save folder and the folders directly inside it, newest first.
pub fn list(root: &Path) -> io::Result<Vec<MediaFile>> {
    let mut files = Vec::new();
    for path in read_folder(root)? {
        if path.is_dir() {
            let name = path.file_name().unwrap_or_default().to_string_lossy();
            // A folder that cannot be read should not hide the others.
            for inner in read_folder(&path).unwrap_or_default() {
                add_media(&mut files, &inner, &name);
            }
        } else {
            add_media(&mut files, &path, "");
        }
    }

    files.sort_by_key(|file| std::cmp::Reverse(file.received_at));
    files.truncate(LIST_LIMIT);
    Ok(files)
}

fn read_folder(folder: &Path) -> io::Result<Vec<PathBuf>> {
    match fs::read_dir(folder) {
        Ok(entries) => Ok(entries
            .filter_map(Result::ok)
            .map(|entry| entry.path())
            .collect()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(Vec::new()),
        Err(error) => Err(error),
    }
}

fn add_media(files: &mut Vec<MediaFile>, path: &Path, folder: &str) {
    if format::kind_of(path).is_some() && path.is_file() {
        files.extend(describe(path, folder));
    }
}

fn describe(path: &Path, folder: &str) -> io::Result<MediaFile> {
    let metadata = fs::metadata(path)?;
    // The other date may be the one the photo was taken. Some systems do not
    // keep this one.
    let received_at = metadata
        .created()
        .or_else(|_| metadata.modified())?
        .duration_since(UNIX_EPOCH)
        .map_or(0, |time| time.as_millis() as u64);

    Ok(MediaFile {
        name: path
            .file_name()
            .map(|name| name.to_string_lossy().into_owned())
            .unwrap_or_default(),
        folder: folder.into(),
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
            partial.finish(&folder, "", "a.jpg").unwrap();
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

    #[test]
    fn finds_the_same_file_but_not_a_similar_one() {
        let folder = test_folder("same");
        fs::create_dir_all(&folder).unwrap();
        for (name, content) in [("a.jpg", "one"), ("a (1).jpg", "two"), ("new", "two")] {
            fs::write(folder.join(name), content).unwrap();
        }
        assert!(has_same(&folder, "a.jpg", &folder.join("new")).unwrap());
        assert!(!has_same(&folder, "b.jpg", &folder.join("new")).unwrap());

        fs::write(folder.join("new"), "six").unwrap();
        assert!(!has_same(&folder, "a.jpg", &folder.join("new")).unwrap());
        fs::remove_dir_all(folder).unwrap();
    }

    #[test]
    fn only_accepts_real_looking_days() {
        assert_eq!(day_folder("2026-12-29"), Some("2026-12-29"));
        for day in ["", "../../../a", "2026-12-2/", "2026/12/29", "2026-12-291"] {
            assert_eq!(day_folder(day), None);
        }
    }
}
