use std::{
    collections::HashMap,
    fs::File,
    io::Read,
    net::IpAddr,
    path::PathBuf,
    sync::{Mutex, MutexGuard, PoisonError},
    time::{Duration, Instant},
};

use serde::Serialize;
use tauri::ipc::Channel;
use tokio::sync::oneshot;

use crate::{
    devices::platform::Platform,
    random::random_id,
    storage::{self, MediaFile},
};

const RECENT_LIMIT: usize = 50;
const PROGRESS_INTERVAL: Duration = Duration::from_millis(80);

/// Everything the UI shows about the open link.
/// Matches `TransferSnapshot` in `src/types/transfer.ts`.
#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    pub link: Option<Link>,
    pub phones: Vec<Phone>,
    pub incoming: Vec<Incoming>,
    /// Newest first, limited to the latest ones.
    pub files: Vec<MediaFile>,
    pub file_count: usize,
    /// Files on this computer that phones may pick up.
    pub shared: Vec<SharedItem>,
}

#[derive(Debug, Clone, Serialize)]
pub struct Link {
    pub url: String,
    /// One string per row, `1` for a dark square.
    pub qr: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct Phone {
    pub address: IpAddr,
    /// Empty when the browser does not say which phone it runs on.
    pub platform: Option<Platform>,
}

#[derive(Debug, Clone, Serialize)]
pub struct Incoming {
    pub id: String,
    pub name: String,
    pub received: u64,
    pub total: u64,
    /// Average bytes per second.
    pub speed: u64,
    #[serde(skip)]
    pub started: Instant,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SharedItem {
    pub id: String,
    pub name: String,
    pub size: u64,
    /// True once a phone has asked for this item.
    pub picked_up: bool,
}

/// A item the user chose to send, with its place on this computer. The path
/// stays in Rust. Phones and the UI only see the random id.
#[derive(Debug, Clone)]
pub struct SharedFile {
    path: PathBuf,
    item: SharedItem,
}

impl SharedFile {
    /// Returns nothing if the file cannot be read or is not a supported item.
    pub fn open(path: PathBuf) -> Option<Self> {
        let name = path.file_name()?.to_string_lossy().into_owned();
        let mut header = [0u8; storage::HEADER_LEN];
        let mut file = File::open(&path).ok()?;
        file.read_exact(&mut header).ok()?;
        let size = file.metadata().ok()?.len();

        if !storage::is_supported(&name, &header) {
            return None;
        }
        Some(Self {
            path,
            item: SharedItem {
                id: random_id().ok()?,
                name,
                size,
                picked_up: false,
            },
        })
    }
}

struct Session {
    token: String,
    /// Dropping this stops the server.
    _stop: oneshot::Sender<()>,
}

#[derive(Default)]
struct Inner {
    session: Option<Session>,
    snapshot: Snapshot,
    shared_paths: HashMap<String, PathBuf>,
    watcher: Option<Channel<Snapshot>>,
    last_progress: Option<Instant>,
    /// When a phone or the user last did something with the link.
    last_used: Option<Instant>,
}

impl Inner {
    fn notify(&self) {
        if let Some(watcher) = &self.watcher {
            // This only fails when the window is gone, and then nobody is watching.
            let _ = watcher.send(self.snapshot.clone());
        }
    }
}

/// Tracks the open link and reports every change to the UI.
#[derive(Default)]
pub struct Transfers {
    inner: Mutex<Inner>,
}

impl Transfers {
    fn lock(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap_or_else(PoisonError::into_inner)
    }

    pub fn watch(&self, watcher: Channel<Snapshot>) {
        let mut inner = self.lock();
        inner.watcher = Some(watcher);
        inner.notify();
    }

    pub fn is_open(&self) -> bool {
        self.lock().session.is_some()
    }

    /// Returns false if another link was opened first.
    pub fn open(&self, token: String, link: Link, stop: oneshot::Sender<()>) -> bool {
        let mut inner = self.lock();
        if inner.session.is_some() {
            return false;
        }
        inner.session = Some(Session { token, _stop: stop });
        inner.last_used = Some(Instant::now());
        inner.snapshot = Snapshot {
            link: Some(link),
            ..Snapshot::default()
        };
        inner.notify();
        true
    }

    pub fn close(&self) {
        let mut inner = self.lock();
        inner.session = None;
        inner.shared_paths.clear();
        inner.snapshot = Snapshot::default();
        inner.notify();
    }

    /// Closes the link if nobody used it for `limit`.
    pub fn close_if_unused(&self, token: &str, limit: Duration, now: Instant) {
        let unused = {
            let inner = self.lock();
            inner.session.as_ref().is_some_and(|s| s.token == token)
                && inner
                    .last_used
                    .is_some_and(|last| now.saturating_duration_since(last) >= limit)
        };
        if unused {
            self.close();
        }
    }

    pub fn is_current(&self, token: &str) -> bool {
        self.lock()
            .session
            .as_ref()
            .is_some_and(|session| session.token == token)
    }

    /// Changes the snapshot, unless this link was closed in the meantime.
    fn update(&self, token: &str, change: impl FnOnce(&mut Inner) -> bool) {
        let mut inner = self.lock();
        let current = inner
            .session
            .as_ref()
            .is_some_and(|session| session.token == token);
        if current && change(&mut inner) {
            inner.notify();
        }
    }

    /// Adds a phone, or corrects its platform if it is already known.
    pub fn add_phone(&self, token: &str, phone: Phone) {
        self.update(token, |inner| {
            inner.last_used = Some(Instant::now());
            let phones = &mut inner.snapshot.phones;
            match phones.iter_mut().find(|p| p.address == phone.address) {
                Some(known) if phone.platform.is_none() || known.platform == phone.platform => {
                    return false;
                }
                Some(known) => known.platform = phone.platform,
                None => phones.push(phone),
            }
            true
        });
    }

    pub fn platform_of(&self, address: IpAddr) -> Option<Platform> {
        let inner = self.lock();
        let phone = inner.snapshot.phones.iter().find(|p| p.address == address);
        phone?.platform
    }

    /// Offers more files. A file that is already offered is not added twice.
    pub fn share(&self, files: Vec<SharedFile>) {
        let mut inner = self.lock();
        if inner.session.is_none() {
            return;
        }
        inner.last_used = Some(Instant::now());
        for SharedFile { path, item } in files {
            if inner.shared_paths.values().any(|known| *known == path) {
                continue;
            }
            inner.shared_paths.insert(item.id.clone(), path);
            inner.snapshot.shared.push(item);
        }
        inner.notify();
    }

    pub fn unshare(&self, id: &str) {
        let mut inner = self.lock();
        inner.shared_paths.remove(id);
        inner.snapshot.shared.retain(|item| item.id != id);
        inner.notify();
    }

    pub fn shared(&self) -> Vec<SharedItem> {
        self.lock().snapshot.shared.clone()
    }

    pub fn shared_file(&self, id: &str) -> Option<(PathBuf, String)> {
        let inner = self.lock();
        let path = inner.shared_paths.get(id)?.clone();
        let item = inner.snapshot.shared.iter().find(|item| item.id == id)?;
        Some((path, item.name.clone()))
    }

    /// False once the link is closed or the user stopped sharing the file.
    pub fn is_shared(&self, token: &str, id: &str) -> bool {
        let mut inner = self.lock();
        inner.last_used = Some(Instant::now());
        inner.session.as_ref().is_some_and(|s| s.token == token)
            && inner.shared_paths.contains_key(id)
    }

    pub fn mark_picked_up(&self, token: &str, id: &str) {
        self.update(token, |inner| {
            match inner.snapshot.shared.iter_mut().find(|p| p.id == id) {
                Some(item) if !item.picked_up => {
                    item.picked_up = true;
                    true
                }
                _ => false,
            }
        });
    }

    pub fn incoming_count(&self) -> usize {
        self.lock().snapshot.incoming.len()
    }

    pub fn add_incoming(&self, token: &str, incoming: Incoming) {
        self.update(token, |inner| {
            inner.snapshot.incoming.push(incoming);
            true
        });
    }

    pub fn set_progress(&self, token: &str, id: &str, received: u64) {
        self.update(token, |inner| {
            inner.last_used = Some(Instant::now());
            if let Some(item) = inner.snapshot.incoming.iter_mut().find(|i| i.id == id) {
                item.received = received;
                let seconds = item.started.elapsed().as_secs_f64().max(0.001);
                item.speed = (received as f64 / seconds) as u64;
            }
            let due = inner
                .last_progress
                .is_none_or(|last| last.elapsed() >= PROGRESS_INTERVAL);
            if due {
                inner.last_progress = Some(Instant::now());
            }
            due
        });
    }

    pub fn remove_incoming(&self, token: &str, id: &str) {
        self.update(token, |inner| {
            let before = inner.snapshot.incoming.len();
            inner.snapshot.incoming.retain(|item| item.id != id);
            inner.snapshot.incoming.len() != before
        });
    }

    pub fn finish_incoming(&self, token: &str, id: &str, item: MediaFile) {
        self.update(token, |inner| {
            let snapshot = &mut inner.snapshot;
            snapshot.incoming.retain(|item| item.id != id);
            snapshot.files.insert(0, item);
            snapshot.files.truncate(RECENT_LIMIT);
            snapshot.file_count += 1;
            true
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_shares_supported_files_while_the_link_is_open() {
        let folder = std::env::temp_dir().join(format!("flingit-share-{}", std::process::id()));
        std::fs::create_dir_all(&folder).unwrap();
        let (item, fake) = (folder.join("a.png"), folder.join("b.png"));
        std::fs::write(&item, b"\x89PNG\r\n\x1a\n0000").unwrap();
        std::fs::write(&fake, b"not a item at all").unwrap();

        assert!(SharedFile::open(fake).is_none());
        let file = SharedFile::open(item).unwrap();
        let id = file.item.id.clone();

        let transfers = Transfers::default();
        transfers.share(vec![file.clone()]);
        assert!(transfers.shared().is_empty());

        let link = Link {
            url: String::new(),
            qr: Vec::new(),
        };
        assert!(transfers.open("token".into(), link, oneshot::channel().0));
        transfers.share(vec![file.clone(), file]);
        assert_eq!(transfers.shared().len(), 1);
        assert!(transfers.shared_file(&id).is_some());

        transfers.close();
        assert!(transfers.shared_file(&id).is_none());
        std::fs::remove_dir_all(folder).unwrap();
    }

    #[test]
    fn closes_only_an_unused_link() {
        let transfers = Transfers::default();
        let link = Link {
            url: String::new(),
            qr: Vec::new(),
        };
        assert!(transfers.open("token".into(), link, oneshot::channel().0));
        let limit = Duration::from_secs(600);
        let after = |seconds| Instant::now() + Duration::from_secs(seconds);

        transfers.close_if_unused("token", limit, after(500));
        assert!(transfers.is_open());
        transfers.close_if_unused("other", limit, after(700));
        assert!(transfers.is_open());
        transfers.close_if_unused("token", limit, after(700));
        assert!(!transfers.is_open());
    }

    #[test]
    fn a_phone_can_correct_its_platform() {
        let transfers = Transfers::default();
        let link = Link {
            url: String::new(),
            qr: Vec::new(),
        };
        assert!(transfers.open("token".into(), link, oneshot::channel().0));
        let address = IpAddr::from([192, 168, 1, 20]);
        for platform in [None, Some(Platform::Ios), None] {
            transfers.add_phone("token", Phone { address, platform });
        }
        assert_eq!(transfers.platform_of(address), Some(Platform::Ios));
        assert_eq!(transfers.lock().snapshot.phones.len(), 1);
    }
}
