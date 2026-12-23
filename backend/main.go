package main

import (
	"log"
	"net/http"
	"time"

	"github.com/gabeeaton/stratocloud-takehome/backend/internal/users"
)

func newMux() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/users", users.List)
	return mux
}

func main() {
	server := &http.Server{
		Addr:              ":8080",
		Handler:           newMux(),
		ReadHeaderTimeout: 5 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Println("API listening on http://localhost:8080")
	log.Fatal(server.ListenAndServe())
}
