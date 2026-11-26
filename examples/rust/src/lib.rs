pub fn discount(total: u32) -> u32 {
    if total >= 100 { 10 } else { 0 }
}

#[cfg(test)]
mod tests {
    use super::discount;

    #[test]
    fn threshold() {
        assert_eq!(discount(100), 10);
        assert_eq!(discount(99), 0);
    }
}
