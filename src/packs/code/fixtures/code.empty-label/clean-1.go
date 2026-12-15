package main

// Main logic runs in a goroutine so the UI stays responsive.
func run() {
	go loop()
}
