fn main() {
    match std::fs::read("a") {
        Ok(b) => use_it(b),
        Err(_) => {
            // a missing file means the default config
        }
    }
    let s = "Err(_) => {}";
}
