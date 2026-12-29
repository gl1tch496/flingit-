use crate::error::AppError;

/// 128 random bits as text, so a link or an id cannot be guessed.
pub fn random_id() -> Result<String, AppError> {
    let mut bytes = [0u8; 16];
    getrandom::fill(&mut bytes).map_err(|_| AppError::Random)?;
    Ok(bytes.iter().map(|byte| format!("{byte:02x}")).collect())
}

#[cfg(test)]
mod tests {
    use super::random_id;

    #[test]
    fn ids_are_long_and_never_repeat() {
        let (first, second) = (random_id().unwrap(), random_id().unwrap());
        assert_eq!(first.len(), 32);
        assert_ne!(first, second);
    }
}
