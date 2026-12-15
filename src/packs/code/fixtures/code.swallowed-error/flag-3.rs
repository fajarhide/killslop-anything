fn main() {
    match std::fs::read("a") {
        Ok(b) => use_it(b),
        Err(_) => {}
    }
    match std::fs::read("b") {
        Ok(b) => use_it(b),
        Err(_) => (),
    }
}
