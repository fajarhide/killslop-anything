pub trait Store {
    fn get(&self) -> u8 {
        unimplemented!()
    }
}

pub const MSG: &str = "todo!() is not allowed";

#[cfg(test)]
mod tests {
    fn later() -> u8 {
        if true { todo!() } else { 0 }
    }
}
