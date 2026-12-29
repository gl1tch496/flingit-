use std::path::Path;

/// How many bytes `is_supported` needs to recognize a file.
pub const HEADER_LEN: usize = 12;

const PHOTO_EXTENSIONS: [&str; 7] = ["heic", "heif", "jpg", "jpeg", "png", "webp", "dng"];
const VIDEO_EXTENSIONS: [&str; 6] = ["mp4", "mov", "m4v", "3gp", "webm", "mkv"];
const HEIF_BRANDS: [&[u8; 4]; 9] = [
    b"heic", b"heix", b"hevc", b"hevx", b"heim", b"heis", b"mif1", b"msf1", b"heif",
];
/// How MP4 and QuickTime files can start, after four bytes with a length.
const VIDEO_BOXES: [&[u8; 4]; 6] = [b"ftyp", b"moov", b"mdat", b"wide", b"free", b"skip"];

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Photo,
    Video,
}

pub fn extensions() -> Vec<&'static str> {
    [&PHOTO_EXTENSIONS[..], &VIDEO_EXTENSIONS[..]].concat()
}

/// Tells photos and videos apart by name. Other files have no kind.
pub fn kind_of(path: &Path) -> Option<Kind> {
    let extension = path.extension()?.to_str()?.to_ascii_lowercase();
    if PHOTO_EXTENSIONS.contains(&extension.as_str()) {
        Some(Kind::Photo)
    } else if VIDEO_EXTENSIONS.contains(&extension.as_str()) {
        Some(Kind::Video)
    } else {
        None
    }
}

pub fn content_type(name: &str) -> &'static str {
    let extension = name.rsplit('.').next().unwrap_or_default();
    match extension.to_ascii_lowercase().as_str() {
        "jpg" | "jpeg" => "image/jpeg",
        "png" => "image/png",
        "webp" => "image/webp",
        "heic" => "image/heic",
        "heif" => "image/heif",
        "dng" => "image/x-adobe-dng",
        "mp4" | "m4v" => "video/mp4",
        "mov" => "video/quicktime",
        "3gp" => "video/3gpp",
        "webm" => "video/webm",
        "mkv" => "video/x-matroska",
        _ => "application/octet-stream",
    }
}

/// Checks both the name and the first bytes, so other files cannot pass.
pub fn is_supported(name: &str, header: &[u8]) -> bool {
    if header.len() < HEADER_LEN {
        return false;
    }
    match kind_of(Path::new(name)) {
        Some(Kind::Photo) => is_photo(name, header),
        Some(Kind::Video) => is_video(header),
        None => false,
    }
}

fn is_photo(name: &str, header: &[u8]) -> bool {
    let is_jpeg = header.starts_with(&[0xFF, 0xD8, 0xFF]);
    let is_png = header.starts_with(b"\x89PNG\r\n\x1a\n");
    let is_webp = header.starts_with(b"RIFF") && &header[8..12] == b"WEBP";
    let is_heif =
        &header[4..8] == b"ftyp" && HEIF_BRANDS.iter().any(|brand| header[8..12] == brand[..]);
    // DNG files are TIFF files, so the name has to say which one it is.
    let is_dng = name.to_ascii_lowercase().ends_with(".dng")
        && (header.starts_with(b"II*\0") || header.starts_with(b"MM\0*"));

    is_jpeg || is_png || is_webp || is_heif || is_dng
}

fn is_video(header: &[u8]) -> bool {
    let is_matroska = header.starts_with(&[0x1A, 0x45, 0xDF, 0xA3]);
    is_matroska || VIDEO_BOXES.iter().any(|name| header[4..8] == name[..])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_every_supported_format() {
        assert!(is_supported("a.JPG", b"\xFF\xD8\xFF\xE000000000"));
        assert!(is_supported("a.png", b"\x89PNG\r\n\x1a\n0000"));
        assert!(is_supported("a.webp", b"RIFF0000WEBP"));
        assert!(is_supported("a.HEIC", b"\0\0\0\x18ftypheic"));
        assert!(is_supported("a.dng", b"II*\x0000000000"));
        assert!(is_supported("a.mp4", b"\0\0\0\x18ftypisom"));
        assert!(is_supported("a.MOV", b"\0\0\0\x14ftypqt  "));
        assert!(is_supported("a.mov", b"\0\0\0\x08wide0000"));
        assert!(is_supported("a.webm", b"\x1A\x45\xDF\xA300000000"));
    }

    #[test]
    fn rejects_other_files() {
        assert!(!is_supported("a.jpg", b"MZ0000000000"));
        assert!(!is_supported("a.mp4", b"MZ0000000000"));
        assert!(!is_supported("a.exe", b"\xFF\xD8\xFF\xE000000000"));
        assert!(!is_supported("a.jpg", b"II*\x0000000000"));
        assert!(!is_supported("a.jpg", b"\0\0\0\x18ftypisom"));
        assert!(!is_supported("a.jpg", b"\xFF\xD8\xFF"));
    }
}
