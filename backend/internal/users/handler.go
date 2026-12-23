package users

import (
	"encoding/json"
	"log"
	"net/http"
)

// List returns the sample user records as a JSON array.
func List(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(sampleUsers); err != nil {
		log.Printf("failed to write users response: %v", err)
	}
}
