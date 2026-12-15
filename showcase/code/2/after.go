package store

import (
	"database/sql"
	"fmt"
)

// LoadUser returns the user's display name, or sql.ErrNoRows when id is unknown.
func LoadUser(db *sql.DB, id int64) (string, error) {
	var name string
	row := db.QueryRow("SELECT name FROM users WHERE id = $1", id)
	if err := row.Scan(&name); err != nil {
		return "", fmt.Errorf("load user %d: %w", id, err)
	}
	return name, nil
}
