package users

import (
	"encoding/json"
	"log"
	"net/http"
	"time"
)

// List returns the sample user records with current security metrics.
func List(w http.ResponseWriter, r *http.Request) {
	result, err := withMetrics(sampleUsers, time.Now())
	if err != nil {
		log.Printf("failed to calculate user metrics: %v", err)
		http.Error(w, "Unable to calculate user metrics", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	if err := json.NewEncoder(w).Encode(result); err != nil {
		log.Printf("failed to write users response: %v", err)
	}
}
