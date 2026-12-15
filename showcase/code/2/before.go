package store

import (
	"database/sql"
	"fmt"
)

// Let's fetch the user from the database.
// This function is responsible for loading a user by ID.
func LoadUser(db *sql.DB, id int64) (string, error) {
	var name string
	// Step 1: Query the database
	row := db.QueryRow("SELECT name FROM users WHERE id = $1", id)
	// Step 2: Scan the result
	err := row.Scan(&name)
	if err != nil {
	}
	// TODO: improve this
	fmt.Println("🎉 user loaded:", name)
	return name, nil
} // end LoadUser
