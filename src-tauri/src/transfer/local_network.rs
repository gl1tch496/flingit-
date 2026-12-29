//! Moves photos over local Wi-Fi, to and from both iOS and Android.
//!
//! The phone scans a QR code and opens a small page that this computer serves.
//! The link contains a random secret and only works until the user stops it.

use std::{
    future::poll_fn,
    net::{IpAddr, SocketAddr, UdpSocket},
    path::PathBuf,
    pin::Pin,
    sync::Arc,
    time::Duration,
};

use axum::{
    body::{Body, Bytes, HttpBody},
    extract::{ConnectInfo, Path, Query, State},
    http::{
        header::{self, HeaderMap, HeaderValue},
        StatusCode,
    },
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use qrcode::{Color, EcLevel, QrCode};
use serde::Deserialize;
use tokio::{
    fs::File,
    io::AsyncWriteExt,
    net::TcpListener,
    sync::{oneshot, Semaphore},
    time::timeout,
};

use super::{
    transfers::{Incoming, Link, Phone, SharedPhoto},
    Transfers,
};
use crate::{
    devices::platform::Platform,
    error::AppError,
    random::random_id,
    storage::{self, PartialPhoto},
};

const MAX_PHOTO_BYTES: u64 = 1024 * 1024 * 1024;
const MAX_UPLOADS: usize = 4;
/// Each download holds one photo in memory.
const MAX_DOWNLOADS: usize = 3;
/// An upload that sends nothing for this long is given up.
const STALL_TIMEOUT: Duration = Duration::from_secs(30);

const CONTENT_SECURITY_POLICY: &str = "default-src 'none'; script-src 'self'; style-src 'self'; \
     img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; \
     frame-ancestors 'none'";

#[derive(Clone)]
struct Context {
    transfers: Arc<Transfers>,
    token: Arc<str>,
    folder: Arc<PathBuf>,
    downloads: Arc<Semaphore>,
}

pub async fn start(transfers: Arc<Transfers>, folder: PathBuf) -> Result<(), AppError> {
    if transfers.is_open() {
        return Ok(());
    }
    std::fs::create_dir_all(&folder).map_err(AppError::Folder)?;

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
        folder: folder.into(),
        downloads: Arc::new(Semaphore::new(MAX_DOWNLOADS)),
    };

    let (stop, stopped) = oneshot::channel::<()>();
    if !transfers.open(token, link, stop) {
        return Ok(());
    }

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
        .route(&format!("{base}/photos"), post(receive_photo))
        .route(&format!("{base}/shared"), get(list_shared))
        .route(&format!("{base}/shared/{{id}}"), get(send_photo))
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

async fn page(
    State(context): State<Context>,
    ConnectInfo(address): ConnectInfo<SocketAddr>,
    headers: HeaderMap,
) -> impl IntoResponse {
    let platform = headers
        .get(header::USER_AGENT)
        .and_then(|value| value.to_str().ok())
        .and_then(Platform::from_user_agent);
    context.transfers.add_phone(
        &context.token,
        Phone {
            address: address.ip(),
            platform,
        },
    );
    asset(
        "text/html; charset=utf-8",
        include_bytes!("phone/index.html"),
    )
    .await
}

async fn list_shared(State(context): State<Context>) -> Json<Vec<SharedPhoto>> {
    Json(context.transfers.shared())
}

#[derive(Deserialize)]
struct SharedQuery {
    /// Present when the phone should save the photo instead of showing it.
    save: Option<String>,
}

/// Sends the original bytes of one photo the user chose to share.
async fn send_photo(
    State(context): State<Context>,
    Path(id): Path<String>,
    Query(query): Query<SharedQuery>,
) -> Result<impl IntoResponse, Refusal> {
    let (path, name) = context
        .transfers
        .shared_file(&id)
        .ok_or(Refusal(StatusCode::NOT_FOUND, "This photo is not shared"))?;
    let _turn = context.downloads.acquire().await.map_err(|_| NOT_READ)?;
    let bytes = tokio::fs::read(path).await.map_err(|_| NOT_READ)?;
    context.transfers.mark_picked_up(&context.token, &id);

    let mode = if query.save.is_some() {
        "attachment"
    } else {
        "inline"
    };
    Ok((
        [
            (header::CONTENT_TYPE, storage::content_type(&name).into()),
            (
                header::CONTENT_DISPOSITION,
                format!("{mode}; filename*=UTF-8''{}", percent_encode(&name)),
            ),
        ],
        bytes,
    ))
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
struct PhotoQuery {
    name: String,
}

/// Why a photo was refused. The text is shown on the phone.
struct Refusal(StatusCode, &'static str);

impl IntoResponse for Refusal {
    fn into_response(self) -> Response {
        // The rest of the upload is not read, so the connection cannot be reused.
        (self.0, [(header::CONNECTION, "close")], self.1).into_response()
    }
}

const NOT_SAVED: Refusal = Refusal(
    StatusCode::INTERNAL_SERVER_ERROR,
    "The computer could not save it",
);
const NOT_READ: Refusal = Refusal(
    StatusCode::INTERNAL_SERVER_ERROR,
    "The computer could not read this photo",
);
const INTERRUPTED: Refusal = Refusal(StatusCode::BAD_REQUEST, "The upload was interrupted");
const UNSUPPORTED: Refusal = Refusal(
    StatusCode::UNSUPPORTED_MEDIA_TYPE,
    "This is not a supported photo",
);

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

async fn receive_photo(
    State(context): State<Context>,
    Query(query): Query<PhotoQuery>,
    headers: HeaderMap,
    mut body: Body,
) -> Result<StatusCode, Refusal> {
    let total = headers
        .get(header::CONTENT_LENGTH)
        .and_then(|value| value.to_str().ok()?.parse::<u64>().ok())
        .ok_or(Refusal(StatusCode::LENGTH_REQUIRED, "The size is missing"))?;
    if total > MAX_PHOTO_BYTES {
        return Err(Refusal(
            StatusCode::PAYLOAD_TOO_LARGE,
            "This photo is too large",
        ));
    }
    if context.transfers.incoming_count() >= MAX_UPLOADS {
        return Err(Refusal(
            StatusCode::TOO_MANY_REQUESTS,
            "Too many photos at once",
        ));
    }

    let name = storage::clean_name(&query.name);
    let id = random_id().map_err(|_| NOT_SAVED)?;
    let partial = PartialPhoto::new(&context.folder, &id).map_err(|_| NOT_SAVED)?;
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
        },
    );

    let mut file = File::create_new(partial.path())
        .await
        .map_err(|_| NOT_SAVED)?;
    let mut first_bytes = Vec::with_capacity(storage::HEADER_LEN);
    let mut checked = false;
    let mut received = 0u64;

    while let Some(chunk) = next_chunk(&mut body).await? {
        if !context.transfers.is_current(&context.token) {
            return Err(Refusal(
                StatusCode::GONE,
                "The link was closed on the computer",
            ));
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
    // Windows cannot rename a file that is still open.
    drop(file.into_std().await);

    let photo = partial
        .finish(&context.folder, &name)
        .map_err(|_| NOT_SAVED)?;
    context
        .transfers
        .finish_incoming(&context.token, &id, photo);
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
    fn qr_code_is_square() {
        let rows = qr_rows("http://192.168.1.20:50000/0123456789abcdef/").unwrap();
        assert!(rows.iter().all(|row| row.len() == rows.len()));
        assert!(rows[0].starts_with("1111111"));
    }
}
