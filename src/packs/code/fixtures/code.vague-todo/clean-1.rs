fn fetch(c: &Client) -> Result<()> {
    // TODO(#42): retry on 503 once the client supports it
    c.get()
}
