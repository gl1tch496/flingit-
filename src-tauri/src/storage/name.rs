const MAX_STEM_CHARS: usize = 120;
const RESERVED: [&str; 4] = ["CON", "PRN", "AUX", "NUL"];

/// Turns the name a phone sent into one that is safe on every desktop system.
/// The result never contains a folder.
pub fn clean_name(name: &str) -> String {
    let base = name.rsplit(['/', '\\']).next().unwrap_or_default();
    let safe: String = base
        .chars()
        .map(|c| match c {
            '<' | '>' | ':' | '"' | '|' | '?' | '*' => '_',
            c if c.is_control() => '_',
            c => c,
        })
        .collect();
    let safe = safe.trim_matches(|c: char| c == '.' || c.is_whitespace());

    let (stem, extension) = safe.rsplit_once('.').unwrap_or((safe, ""));
    let mut stem: String = stem.chars().take(MAX_STEM_CHARS).collect();
    if stem.is_empty() {
        stem = "photo".into();
    }
    if is_reserved(&stem) {
        stem.insert(0, '_');
    }

    match extension {
        "" => stem,
        extension => format!("{stem}.{extension}"),
    }
}

/// Windows treats names such as `CON` and `COM1.jpg` as devices.
fn is_reserved(stem: &str) -> bool {
    let first = stem.split('.').next().unwrap_or_default().trim_end();
    let upper = first.to_ascii_uppercase();
    let is_port = (upper.starts_with("COM") || upper.starts_with("LPT"))
        && upper.chars().count() == 4
        && upper.ends_with(|c: char| c.is_ascii_digit());

    RESERVED.contains(&upper.as_str()) || is_port
}

#[cfg(test)]
mod tests {
    use super::clean_name;

    #[test]
    fn keeps_normal_names() {
        assert_eq!(clean_name("IMG_0001.HEIC"), "IMG_0001.HEIC");
        assert_eq!(clean_name("été à la mer.jpg"), "été à la mer.jpg");
    }

    #[test]
    fn removes_folders_and_unsafe_characters() {
        assert_eq!(clean_name("../../secret.jpg"), "secret.jpg");
        assert_eq!(clean_name("C:\\Windows\\a.png"), "a.png");
        assert_eq!(clean_name("a.jpg:stream.jpg"), "a.jpg_stream.jpg");
        assert_eq!(clean_name("a\0b?.jpg"), "a_b_.jpg");
        assert_eq!(clean_name(".."), "photo");
        assert_eq!(clean_name("con.jpg"), "_con.jpg");
        assert_eq!(clean_name("COM1.x.jpg"), "_COM1.x.jpg");
    }
}
