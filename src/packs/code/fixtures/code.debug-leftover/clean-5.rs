pub fn area(w: u32, h: u32) -> u32 {
    w * h
}

#[cfg(test)]
mod tests {
    #[test]
    fn area_works() {
        assert_eq!(dbg!(super::area(2, 3)), 6);
    }
}
