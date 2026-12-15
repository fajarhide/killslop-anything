package main

func warm(client *Client, url string) {
	// Retry because the first call warms the cache
	client.Get(url)
}
