package main

// Server is a server.
type Server struct{}

// Close closes the server.
func (s *Server) Close() {}

func main() {
	// os.Exit(1)
	os.Exit(2)
	// Close the server once the
	// listener has drained.
	s.Close()
}
