package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gabeeaton/stratocloud-takehome/backend/internal/users"
)

func TestListUsers(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/users", nil)
	rec := httptest.NewRecorder()
	newMux().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("content type = %q, want application/json", got)
	}

	var result []users.UserMetrics
	if err := json.NewDecoder(rec.Body).Decode(&result); err != nil {
		t.Fatalf("invalid JSON response: %v", err)
	}
	if len(result) != 8 {
		t.Fatalf("got %d users, want 8", len(result))
	}
	if got := rec.Header().Get("Cache-Control"); got != "no-store" {
		t.Errorf("cache control = %q, want no-store", got)
	}
	first := result[0]
	if first.Name != "Foo Bar1" || first.CreatedAt != "2020-10-01" ||
		first.PasswordChangedAt != "2021-10-01" || first.LastAccessedAt != "2025-01-04" || !first.MFAEnabled {
		t.Errorf("unexpected first record: %+v", first)
	}
	if first.DaysSincePasswordChange <= 0 || first.DaysSinceLastAccess <= 0 {
		t.Errorf("expected positive computed metrics: %+v", first)
	}
	enabled := 0
	for _, user := range result {
		if user.MFAEnabled {
			enabled++
		}
	}
	if enabled != 4 {
		t.Errorf("got %d MFA-enabled users, want 4", enabled)
	}
}

func TestUnsupportedMethod(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/api/users", nil)
	rec := httptest.NewRecorder()
	newMux().ServeHTTP(rec, req)
	if rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("status = %d, want %d", rec.Code, http.StatusMethodNotAllowed)
	}
}

func TestUnknownRoute(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/unknown", nil)
	rec := httptest.NewRecorder()
	newMux().ServeHTTP(rec, req)
	if rec.Code != http.StatusNotFound {
		t.Errorf("status = %d, want %d", rec.Code, http.StatusNotFound)
	}
}
