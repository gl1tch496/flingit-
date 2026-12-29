use std::path::Path;

/// How many bytes `is_supported` needs to recognize a photo.
pub const HEADER_LEN: usize = 12;

pub const EXTENSIONS: [&str; 7] = ["heic", "heif", "jpg", "jpeg", "png", "webp", "dng"];
const HEIF_BRANDS: [&[u8; 4]; 9] = [
    b"heic", b"heix", b"hevc", b"hevx", b"heim", b"heis", b"mif1", b"msf1", b"heif",
];

pub fn has_photo_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .is_some_and(|extension| {
            EXTENSIONS
                .iter()
                .any(|known| known.eq_ignore_ascii_case(extension))
        })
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
        _ => "application/octet-stream",
    }
}

/// Checks both the name and the first bytes, so other files cannot pass as photos.
pub fn is_supported(name: &str, header: &[u8]) -> bool {
    if !has_photo_extension(Path::new(name)) || header.len() < HEADER_LEN {
        return false;
    }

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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_every_planned_format() {
        assert!(is_supported("a.JPG", b"\xFF\xD8\xFF\xE000000000"));
        assert!(is_supported("a.png", b"\x89PNG\r\n\x1a\n0000"));
        assert!(is_supported("a.webp", b"RIFF0000WEBP"));
        assert!(is_supported("a.HEIC", b"\0\0\0\x18ftypheic"));
        assert!(is_supported("a.dng", b"II*\x0000000000"));
    }

    #[test]
    fn rejects_other_files() {
        assert!(!is_supported("a.jpg", b"MZ0000000000"));
        assert!(!is_supported("a.exe", b"\xFF\xD8\xFF\xE000000000"));
        assert!(!is_supported("a.jpg", b"II*\x0000000000"));
        assert!(!is_supported("a.jpg", b"\xFF\xD8\xFF"));
    }
}
