package main

import "fmt"

func run(x int) {
	fmt.Println("DEBUG: x =", x)
	fmt.Printf(`DEBUG %d`, x)
}
