use serde::{Deserialize, Serialize};

/// The phone platforms Flingit is designed for. Both are first-class senders.
/// Matches `Platform` in `src/types/device.ts`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Platform {
    Ios,
    Android,
}

impl Platform {
    /// The name people know the phone by.
    pub fn label(self) -> &'static str {
        match self {
            Self::Ios => "iPhone",
            Self::Android => "Android",
        }
    }

    /// Reads the platform from a browser's `User-Agent`, if it names one.
    pub fn from_user_agent(user_agent: &str) -> Option<Self> {
        if ["iPhone", "iPad", "iPod"]
            .iter()
            .any(|device| user_agent.contains(device))
        {
            Some(Self::Ios)
        } else if user_agent.contains("Android") {
            Some(Self::Android)
        } else {
            None
        }
    }
}

#[cfg(test)]
mod tests {
    use super::Platform;

    #[test]
    fn recognizes_both_platforms() {
        let iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)";
        let android = "Mozilla/5.0 (Linux; Android 15; Pixel 8)";
        assert_eq!(Platform::from_user_agent(iphone), Some(Platform::Ios));
        assert_eq!(Platform::from_user_agent(android), Some(Platform::Android));
        assert_eq!(Platform::from_user_agent("Mozilla/5.0 (X11; Linux)"), None);
    }
}
