fn poll(&self) -> State {
    // Load the state
    let state = self.state.load(Acquire);
    // Push the value
    self.tx.push(value);
    match err.kind() {
        // TimedOut
        TimedOut => retry(),
        _ => fail(),
    }
}
