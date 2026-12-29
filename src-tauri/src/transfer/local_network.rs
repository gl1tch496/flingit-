//! Moves files over local Wi-Fi, to and from both iOS and Android.
//!
//! The phone scans a QR code and opens a small page that this computer serves.
//! The link contains a random secret and only works until the user stops it.

use std::{
    future::poll_fn,
    io::{self, SeekFrom},
    net::{IpAddr, SocketAddr, UdpSocket},
    pin::Pin,
    sync::Arc,
    task::{Context as TaskContext, Poll},
    time::{Duration, Instant},
};

use axum::{
    body::{Body, Bytes, HttpBody},
    extract::{ConnectInfo, Path, Query, State},
    http::{
        header::{self, HeaderMap, HeaderValue},
        StatusCode,
    },
    middleware::{self, Next},
    response::{Html, IntoResponse, Response},
    routing::{get, post},
    serve::ListenerExt,
    Json, Router,
};
use qrcode::{Color, EcLevel, QrCode};
use serde::Deserialize;
use tokio::{
    fs::File,
    io::{AsyncRead, AsyncReadExt, AsyncSeekExt, AsyncWriteExt, ReadBuf, Take},
    net::TcpListener,
    sync::oneshot,
    time::timeout,
};
use tokio_util::io::ReaderStream;

use super::{
    transfers::{Incoming, Link, Phone, SharedItem},
    Transfers,
};
use crate::{
    devices::platform::Platform,
    error::AppError,
    random::random_id,
    settings::{Language, Organize, SettingsStore},
    storage::{self, PartialFile},
};

const MAX_UPLOADS: usize = 4;
/// How much of a file is read from disk at once.
const READ_SIZE: usize = 2 * 1024 * 1024;
/// An upload that sends nothing for this long is given up.
const UNUSED_CHECK: Duration = Duration::from_secs(15);
const STALL_TIMEOUT: Duration = Duration::from_secs(30);

const CONTENT_SECURITY_POLICY: &str = "default-src 'none'; script-src 'self'; style-src 'self'; \
     img-src 'self'; media-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; \
     frame-ancestors 'none'";

#[derive(Clone)]
struct Context {
    transfers: Arc<Transfers>,
    token: Arc<str>,
    settings: Arc<SettingsStore>,
}

pub async fn start(
    transfers: Arc<Transfers>,
    settings: Arc<SettingsStore>,
) -> Result<(), AppError> {
    if transfers.is_open() {
        return Ok(());
    }
    std::fs::create_dir_all(settings.get().folder).map_err(AppError::Folder)?;

    // Listening on this one address keeps other networks out.
    let listener = TcpListener::bind((local_address()?, 0))
        .await
        .map_err(AppError::Server)?;
    let address = listener.local_addr().map_err(AppError::Server)?;

    let token = random_id()?;
    let url = format!("http://{address}/{token}/");
    let link = Link {
        qr: qr_rows(&url)?,
        url,
    };
    let context = Context {
        transfers: transfers.clone(),
        token: token.as_str().into(),
        settings,
    };

    let (stop, stopped) = oneshot::channel::<()>();
    if !transfers.open(token, link, stop) {
        return Ok(());
    }

    // Sends small answers at once instead of waiting to fill a packet.
    let listener = listener.tap_io(|connection| {
        let _ = connection.set_nodelay(true);
    });
    tauri::async_runtime::spawn(close_when_unused(context.clone()));
    let service = router(context).into_make_service_with_connect_info::<SocketAddr>();
    tauri::async_runtime::spawn(async move {
        let result = axum::serve(listener, service)
            .with_graceful_shutdown(async {
                let _ = stopped.await;
            })
            .await;
        if let Err(error) = result {
            eprintln!("The local server stopped: {error}");
        }
    });

    Ok(())
}

/// Ends a forgotten link after the time chosen in Settings.
async fn close_when_unused(context: Context) {
    while context.transfers.is_current(&context.token) {
        tokio::time::sleep(UNUSED_CHECK).await;
        let minutes = context.settings.get().options.close_after_minutes;
        if minutes > 0 {
            let limit = Duration::from_secs(u64::from(minutes) * 60);
            context
                .transfers
                .close_if_unused(&context.token, limit, Instant::now());
        }
    }
}

/// The address phones on the same network can reach. Connecting a UDP socket
/// only picks a route. It does not send anything.
fn local_address() -> Result<IpAddr, AppError> {
    let socket = UdpSocket::bind(("0.0.0.0", 0)).map_err(AppError::Server)?;
    socket
        .connect(("192.0.2.1", 9))
        .map_err(|_| AppError::NoNetwork)?;
    let ip = socket.local_addr().map_err(AppError::Server)?.ip();

    if ip.is_loopback() || ip.is_unspecified() {
        return Err(AppError::NoNetwork);
    }
    Ok(ip)
}

fn qr_rows(text: &str) -> Result<Vec<String>, AppError> {
    let code =
        QrCode::with_error_correction_level(text, EcLevel::M).map_err(|_| AppError::QrCode)?;
    Ok(code
        .to_colors()
        .chunks(code.width())
        .map(|row| {
            row.iter()
                .map(|color| if *color == Color::Dark { '1' } else { '0' })
                .collect()
        })
        .collect())
}

fn router(context: Context) -> Router {
    let base = format!("/{}", context.token);

    Router::new()
        .route(&format!("{base}/"), get(page))
        .route(
            &format!("{base}/app.js"),
            get(|| asset("text/javascript", include_bytes!("phone/app.js"))),
        )
        .route(
            &format!("{base}/text.js"),
            get(|| {
                asset(
                    "text/javascript; charset=utf-8",
                    include_bytes!("phone/text.js"),
                )
            }),
        )
        .route(
            &format!("{base}/style.css"),
            get(|| asset("text/css", include_bytes!("phone/style.css"))),
        )
        .route(
            &format!("{base}/logo.png"),
            get(|| asset("image/png", include_bytes!("phone/logo.png"))),
        )
        .route(
            &format!("{base}/figtree.ttf"),
            get(|| {
                asset(
                    "font/ttf",
                    include_bytes!("../../../src/app/fonts/Figtree-Variable.ttf"),
                )
            }),
        )
        .route(&format!("{base}/hello"), post(hello))
        .route(&format!("{base}/files"), post(receive_file))
        .route(&format!("{base}/shared"), get(list_shared))
        .route(&format!("{base}/shared/{{id}}"), get(send_file))
        .layer(middleware::from_fn_with_state(context.clone(), guard))
        .with_state(context)
}

/// Refuses closed links and adds safety headers to every answer.
async fn guard(
    State(context): State<Context>,
    request: axum::extract::Request,
    next: Next,
) -> Response {
    let mut response = if context.transfers.is_current(&context.token) {
        next.run(request).await
    } else {
        StatusCode::GONE.into_response()
    };

    let headers = response.headers_mut();
    for (name, value) in [
        (header::CONTENT_SECURITY_POLICY, CONTENT_SECURITY_POLICY),
        (header::CACHE_CONTROL, "no-store"),
        (header::REFERRER_POLICY, "no-referrer"),
        (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
    ] {
        headers.insert(name, HeaderValue::from_static(value));
    }
    response
}

async fn asset(content_type: &'static str, bytes: &'static [u8]) -> impl IntoResponse {
    ([(header::CONTENT_TYPE, content_type)], bytes)
}

fn platform_of(headers: &HeaderMap) -> Option<Platform> {
    let user_agent = headers.get(header::USER_AGENT)?.to_str().ok()?;
    Platform::from_user_agent(user_agent)
}

async fn page(
    State(context): State<Context>,
    ConnectInfo(address): ConnectInfo<SocketAddr>,
    headers: HeaderMap,
) -> impl IntoResponse {
    context.transfers.add_phone(
        &context.token,
        Phone {
            address: address.ip(),
            platform: platform_of(&headers),
        },
    );
    let html = include_str!("phone/index.html");
    Html(match context.settings.language() {
        Language::En => html.to_owned(),
        // The script replaces the texts.
        Language::Ar => html.replacen(r#"<html lang="en">"#, r#"<html lang="ar" dir="rtl">"#, 1),
    })
}

#[derive(Deserialize)]
struct HelloQuery {
    platform: Platform,
}

/// The page tells which phone it runs on. It knows better than the first
/// request, because a browser that asks for desktop pages hides its phone.
async fn hello(
    State(context): State<Context>,
    ConnectInfo(address): ConnectInfo<SocketAddr>,
    Query(query): Query<HelloQuery>,
) -> StatusCode {
    context.transfers.add_phone(
        &context.token,
        Phone {
            address: address.ip(),
            platform: Some(query.platform),
        },
    );
    StatusCode::NO_CONTENT
}

async fn list_shared(State(context): State<Context>) -> Json<Vec<SharedItem>> {
    Json(context.transfers.shared())
}

#[derive(Deserialize)]
struct SharedQuery {
    /// Present when the phone should save the file instead of showing it.
    save: Option<String>,
}

/// Which bytes of a file a phone asked for. Video players ask for parts.
#[derive(Debug, PartialEq, Eq)]
enum Part {
    Whole,
    Bytes { start: u64, end: u64 },
    OutOfRange,
}

/// Reads a `Range` header. Anything other than one simple range gets the whole file.
fn requested_part(range: Option<&str>, size: u64) -> Part {
    let Some((first, last)) = range
        .and_then(|range| range.strip_prefix("bytes="))
        .and_then(|range| range.split_once('-'))
    else {
        return Part::Whole;
    };

    let (start, end) = match (first.parse::<u64>(), last.parse::<u64>()) {
        (Ok(start), Ok(end)) if start <= end => (start, end.min(size.saturating_sub(1))),
        (Ok(start), Err(_)) if last.is_empty() => (start, size.saturating_sub(1)),
        (Err(_), Ok(count)) if first.is_empty() && count > 0 => {
            (size.saturating_sub(count), size.saturating_sub(1))
        }
        _ => return Part::Whole,
    };
    if start >= size {
        return Part::OutOfRange;
    }
    Part::Bytes { start, end }
}

/// Reads a shared file, and stops as soon as it is no longer shared.
struct SharedReader {
    file: Take<File>,
    context: Context,
    id: String,
}

impl AsyncRead for SharedReader {
    fn poll_read(
        mut self: Pin<&mut Self>,
        task: &mut TaskContext<'_>,
        buffer: &mut ReadBuf<'_>,
    ) -> Poll<io::Result<()>> {
        if !self
            .context
            .transfers
            .is_shared(&self.context.token, &self.id)
        {
            return Poll::Ready(Err(io::ErrorKind::ConnectionAborted.into()));
        }
        Pin::new(&mut self.file).poll_read(task, buffer)
    }
}

/// Streams the original bytes of one file the user chose to share.
async fn send_file(
    State(context): State<Context>,
    Path(id): Path<String>,
    Query(query): Query<SharedQuery>,
    headers: HeaderMap,
) -> Result<Response, Refusal> {
    let (path, name) = context
        .transfers
        .shared_file(&id)
        .ok_or(Refusal(StatusCode::NOT_FOUND, "notShared"))?;
    let mut file = File::open(path).await.map_err(|_| NOT_READ)?;
    let size = file.metadata().await.map_err(|_| NOT_READ)?.len();

    let range = headers.get(header::RANGE).and_then(|v| v.to_str().ok());
    let (status, start, length) = match requested_part(range, size) {
        Part::Whole => (StatusCode::OK, 0, size),
        Part::Bytes { start, end } => (StatusCode::PARTIAL_CONTENT, start, end - start + 1),
        Part::OutOfRange => {
            return Ok((
                StatusCode::RANGE_NOT_SATISFIABLE,
                [(header::CONTENT_RANGE, format!("bytes */{size}"))],
            )
                .into_response())
        }
    };
    if start > 0 {
        file.seek(SeekFrom::Start(start))
            .await
            .map_err(|_| NOT_READ)?;
    }
    context.transfers.mark_picked_up(&context.token, &id);

    let mode = if query.save.is_some() {
        "attachment"
    } else {
        "inline"
    };
    let reader = SharedReader {
        file: file.take(length),
        context,
        id,
    };
    let mut response = (
        status,
        [
            (header::CONTENT_TYPE, storage::content_type(&name).into()),
            (header::CONTENT_LENGTH, length.to_string()),
            (header::ACCEPT_RANGES, "bytes".into()),
            (
                header::CONTENT_DISPOSITION,
                format!("{mode}; filename*=UTF-8''{}", percent_encode(&name)),
            ),
        ],
        Body::from_stream(ReaderStream::with_capacity(reader, READ_SIZE)),
    )
        .into_response();
    if status == StatusCode::PARTIAL_CONTENT {
        let value = format!("bytes {start}-{}/{size}", start + length - 1);
        let value = HeaderValue::try_from(value).map_err(|_| NOT_READ)?;
        response.headers_mut().insert(header::CONTENT_RANGE, value);
    }
    Ok(response)
}

fn percent_encode(text: &str) -> String {
    text.bytes()
        .map(|byte| match byte {
            b'a'..=b'z' | b'A'..=b'Z' | b'0'..=b'9' | b'.' | b'-' | b'_' => {
                char::from(byte).to_string()
            }
            _ => format!("%{byte:02X}"),
        })
        .collect()
}

#[derive(Deserialize)]
struct FileQuery {
    name: String,
    /// The file's date on the phone, in milliseconds since 1970.
    modified: Option<u64>,
    /// The same date as a day in the phone's time zone.
    day: Option<String>,
}

/// Why a file was refused. The phone page has a text for each code.
struct Refusal(StatusCode, &'static str);

impl IntoResponse for Refusal {
    fn into_response(self) -> Response {
        // The rest of the upload is not read, so the connection cannot be reused.
        (self.0, [(header::CONNECTION, "close")], self.1).into_response()
    }
}

const NOT_SAVED: Refusal = Refusal(StatusCode::INTERNAL_SERVER_ERROR, "notSaved");
const NO_SPACE: Refusal = Refusal(StatusCode::INSUFFICIENT_STORAGE, "noSpace");
const NOT_READ: Refusal = Refusal(StatusCode::INTERNAL_SERVER_ERROR, "notRead");
const INTERRUPTED: Refusal = Refusal(StatusCode::BAD_REQUEST, "interrupted");
const UNSUPPORTED: Refusal = Refusal(StatusCode::UNSUPPORTED_MEDIA_TYPE, "unsupported");

/// Removes the progress row however the upload ends.
struct IncomingRow {
    context: Context,
    id: String,
}

impl Drop for IncomingRow {
    fn drop(&mut self) {
        self.context
            .transfers
            .remove_incoming(&self.context.token, &self.id);
    }
}

/// Answers `200 OK` instead of `201 Created` if the computer already has the file.
async fn receive_file(
    State(context): State<Context>,
    ConnectInfo(address): ConnectInfo<SocketAddr>,
    Query(query): Query<FileQuery>,
    headers: HeaderMap,
    mut body: Body,
) -> Result<StatusCode, Refusal> {
    let total = headers
        .get(header::CONTENT_LENGTH)
        .and_then(|value| value.to_str().ok()?.parse::<u64>().ok())
        .ok_or(Refusal(StatusCode::LENGTH_REQUIRED, "interrupted"))?;
    if context.transfers.incoming_count() >= MAX_UPLOADS {
        return Err(Refusal(StatusCode::TOO_MANY_REQUESTS, "tooMany"));
    }

    let settings = context.settings.get();
    let subfolder = match settings.options.organize {
        Organize::Off => "",
        Organize::Day => query
            .day
            .as_deref()
            .and_then(storage::day_folder)
            .unwrap_or_default(),
        Organize::Phone => context
            .transfers
            .platform_of(address.ip())
            .or_else(|| platform_of(&headers))
            .map_or("Other", Platform::label),
    };
    let name = storage::clean_name(&query.name);
    let id = random_id().map_err(|_| NOT_SAVED)?;
    let partial = PartialFile::new(&settings.folder, &id).map_err(|_| NOT_SAVED)?;
    let row = IncomingRow {
        context: context.clone(),
        id: id.clone(),
    };
    context.transfers.add_incoming(
        &context.token,
        Incoming {
            id: id.clone(),
            name: name.clone(),
            received: 0,
            total,
            speed: 0,
            started: Instant::now(),
        },
    );

    let mut file = File::create_new(partial.path())
        .await
        .map_err(|_| NOT_SAVED)?;
    // Reserving the space first avoids a full disk halfway and a scattered file.
    file.set_len(total).await.map_err(|_| NO_SPACE)?;
    let mut first_bytes = Vec::with_capacity(storage::HEADER_LEN);
    let mut checked = false;
    let mut received = 0u64;

    while let Some(chunk) = next_chunk(&mut body).await? {
        if !context.transfers.is_current(&context.token) {
            return Err(Refusal(StatusCode::GONE, "closed"));
        }

        if !checked {
            let missing = storage::HEADER_LEN - first_bytes.len();
            first_bytes.extend_from_slice(&chunk[..missing.min(chunk.len())]);
            if first_bytes.len() == storage::HEADER_LEN {
                if !storage::is_supported(&name, &first_bytes) {
                    return Err(UNSUPPORTED);
                }
                checked = true;
            }
        }

        file.write_all(&chunk).await.map_err(|_| NOT_SAVED)?;
        received += chunk.len() as u64;
        context
            .transfers
            .set_progress(&context.token, &id, received);
    }

    if !checked {
        return Err(UNSUPPORTED);
    }
    if received != total {
        return Err(INTERRUPTED);
    }

    file.sync_all().await.map_err(|_| NOT_SAVED)?;
    // Windows cannot rename a file that is still open, so this also closes it.
    let file = file.into_std().await;
    if let Some(date) = query.modified.and_then(storage::file_date) {
        if settings.options.keep_dates {
            // The file itself matters more than its date.
            let _ = file.set_modified(date);
        }
    }
    drop(file);

    if settings.options.skip_duplicates {
        let (folder, name) = (settings.folder.join(subfolder), name.clone());
        let path = partial.path().to_owned();
        let same =
            tauri::async_runtime::spawn_blocking(move || storage::has_same(&folder, &name, &path));
        if matches!(same.await, Ok(Ok(true))) {
            return Ok(StatusCode::OK);
        }
    }

    let file = partial
        .finish(&settings.folder, subfolder, &name)
        .map_err(|_| NOT_SAVED)?;
    context.transfers.finish_incoming(&context.token, &id, file);
    drop(row);

    Ok(StatusCode::CREATED)
}

async fn next_chunk(body: &mut Body) -> Result<Option<Bytes>, Refusal> {
    loop {
        let frame = timeout(
            STALL_TIMEOUT,
            poll_fn(|context| Pin::new(&mut *body).poll_frame(context)),
        )
        .await
        .map_err(|_| INTERRUPTED)?;

        match frame {
            None => return Ok(None),
            Some(Err(_)) => return Err(INTERRUPTED),
            // Frames without data are trailers, which do not matter here.
            Some(Ok(frame)) => {
                if let Ok(data) = frame.into_data() {
                    return Ok(Some(data));
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn file_names_are_safe_in_headers() {
        assert_eq!(percent_encode("a\"\r\nb.jpg"), "a%22%0D%0Ab.jpg");
        assert_eq!(percent_encode("\u{e9}.png"), "%C3%A9.png");
    }

    #[test]
    fn understands_the_ranges_video_players_ask_for() {
        let part = |range| requested_part(Some(range), 100);
        assert_eq!(requested_part(None, 100), Part::Whole);
        assert_eq!(part("bytes=0-1"), Part::Bytes { start: 0, end: 1 });
        assert_eq!(part("bytes=40-"), Part::Bytes { start: 40, end: 99 });
        assert_eq!(part("bytes=90-500"), Part::Bytes { start: 90, end: 99 });
        assert_eq!(part("bytes=-10"), Part::Bytes { start: 90, end: 99 });
        assert_eq!(part("bytes=100-"), Part::OutOfRange);
        assert_eq!(part("bytes=5-2"), Part::Whole);
        assert_eq!(part("bytes=0-1,5-9"), Part::Whole);
        assert_eq!(requested_part(Some("bytes=0-"), 0), Part::OutOfRange);
    }

    #[test]
    fn qr_code_is_square() {
        let rows = qr_rows("http://192.168.1.20:50000/0123456789abcdef/").unwrap();
        assert!(rows.iter().all(|row| row.len() == rows.len()));
        assert!(rows[0].starts_with("1111111"));
    }
}
